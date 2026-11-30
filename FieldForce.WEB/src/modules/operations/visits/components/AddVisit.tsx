import { useState, useEffect, useRef, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import { apiRequest } from "../../../../api/httpClient";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { visitGetById, visitInsertUpdate } from "../services/VisitService";

interface AddVisitProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  addSettings?: ControlSettingItem[];
}

const getCurrentTimeHHMM = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
};

const DEFAULT_FORM: Record<string, unknown> = {
  visitId: 0,
  accountMasterId: 0,
  accountName: "",
  cityId: 0,
  categoryMasterId: 0,
  companyMasterId: 0,
  branchMasterId: 0,
  divisionMasterId: 0,
  contactPersonName: "",
  architectName: "",
  ddmVisitTypeId: 0,
  visitDetails: "",
  modeOfCommunication: "0",
  startTime: "",
  endTime: "",
  visitStatus: "0",
  ddmStageId: 0,
  nextVisitDate: "",
  nextVisitTime: "",
  nextVisitSubject: "",
  visitDate: "",
  remarks: "",
  tripId: 0,
  previousVisitId: 0,
  mapKM: 0,
  latitude: 0,
  longitude: 0,
  location: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [{"name":"accountName","label":"Party / Account","type":"text","required":true},{"name":"visitDate","label":"Visit Date","type":"text"},{"name":"remarks","label":"Remarks","type":"textarea"}];

export default function AddVisit({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  addSettings = [],
}: AddVisitProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const partyCacheRef = useRef<Record<string, unknown>[] | null>(null);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      const nowTime = getCurrentTimeHHMM();
      setFormData({
        ...DEFAULT_FORM,
        startTime: nowTime,
        endTime: nowTime,
      });
      if (typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(6));
            const lng = Number(pos.coords.longitude.toFixed(6));
            setFormData((prev) => ({
              ...prev,
              latitude: prev.latitude || lat,
              longitude: prev.longitude || lng,
              location: prev.location || `${lat}, ${lng}`,
            }));
          },
          () => {
            // Ignore geolocation errors
          },
          { timeout: 5000 }
        );
      }
      return;
    }
    if (selectedRow) {
      setFormData({ ...selectedRow });
    }
    setLoading(true);
    visitGetById(recordIdToEdit, userId)
      .then((res) => {
        if (Array.isArray(res) && res.length > 0 && typeof res[0] === "object" && res[0] !== null) {
          setFormData({ ...(res[0] as Record<string, unknown>) });
        } else if (res && typeof res === "object" && "data" in res) {
          const payload = (res as { data?: unknown }).data;
          if (payload && typeof payload === "object") {
            setFormData({ ...(payload as Record<string, unknown>) });
          }
        } else if (res && typeof res === "object") {
          setFormData({ ...(res as Record<string, unknown>) });
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load Visit Management details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, userId, onSaveError]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "accountMasterId" && value) {
      const targetId = Number(value);
      const applyPartyDetails = (list: Record<string, unknown>[]) => {
        const party = list.find((p) => Number(p.accountMasterId ?? 0) === targetId);
        if (!party) return;
        setFormData((prev) => ({
          ...prev,
          accountName: String(party.accountName ?? prev.accountName ?? ""),
          cityId: Number(party.cityId ?? prev.cityId ?? 0),
          contactPersonName: String(party.contactPersonName ?? prev.contactPersonName ?? ""),
        }));
      };
      if (partyCacheRef.current) {
        applyPartyDetails(partyCacheRef.current);
      } else {
        void apiRequest<Record<string, unknown>[]>("/api/AccountMaster/GetPartyDealerList", {
          method: "POST",
          body: { userId },
        }).then((res) => {
          if (Array.isArray(res)) {
            partyCacheRef.current = res;
            applyPartyDetails(res);
          }
        });
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;
    if (addSettings.length > 0) {
      const check = validateUdfForm(formData, addSettings);
      if (!check.isValid) {
        onSaveError(check.firstError || "Please fill required fields");
        return;
      }
    }
    const startTimeStr = String(formData.startTime ?? "").trim();
    const endTimeStr = String(formData.endTime ?? "").trim();
    if (startTimeStr && endTimeStr && endTimeStr < startTimeStr) {
      onSaveError("End Time must be greater than or equal to Start Time.");
      return;
    }
    setSaving(true);
    try {
      const toNum = (v: unknown) => {
        if (v === "" || v === null || v === undefined) return 0;
        const n = Number(v);
        return Number.isNaN(n) ? 0 : n;
      };
      const rawNextDate = String(formData.nextVisitDate ?? "").trim();
      const rawNextTime = String(formData.nextVisitTime ?? "").trim() || "00:00";
      let nextVisitDateTime = "";
      if (rawNextDate) {
        const parts = rawNextDate.split("-");
        const ddmmyyyy = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : rawNextDate;
        const hhmmss = rawNextTime.length === 5 ? `${rawNextTime}:00` : rawNextTime;
        nextVisitDateTime = `${ddmmyyyy} ${hhmmss}`;
      }
      const normalizedForm: Record<string, unknown> = {
        ...formData,
        visitId: toNum(formData.visitId),
        categoryMasterId: toNum(formData.categoryMasterId),
        accountMasterId: toNum(formData.accountMasterId),
        cityId: toNum(formData.cityId),
        companyMasterId: toNum(formData.companyMasterId),
        branchMasterId: toNum(formData.branchMasterId),
        divisionMasterId: toNum(formData.divisionMasterId),
        ddmVisitTypeId: toNum(formData.ddmVisitTypeId),
        ddmStageId: toNum(formData.ddmStageId),
        modeOfCommunication: toNum(formData.modeOfCommunication),
        visitStatus: toNum(formData.visitStatus),
        tripId: toNum(formData.tripId),
        previousVisitId: toNum(formData.previousVisitId),
        mapKM: toNum(formData.mapKM),
        latitude: toNum(formData.latitude),
        longitude: toNum(formData.longitude),
        nextVisitDateTime,
        remakrs: formData.remarks ?? formData.remakrs ?? "",
        remarks: formData.remarks ?? formData.remakrs ?? "",
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await visitInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
      };
      if (res.code === 200 || res.success === true) {
        onSaveSuccess(res.message || res.returnMessage || "Visit Management saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Visit Management");
      }
    } catch {
      onSaveError("Failed to save Visit Management");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Visit Management" : recordIdToEdit ? "Edit Visit Management" : "Add Visit Management";

  return (
    <OffCanvas
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {isViewMode ? "Close" : "Cancel"}
          </button>
          {!isViewMode && true && (
            <button
              type="submit"
              form="add-visit-form"
              disabled={saving || loading}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
              <span>{saving ? "Saving..." : "Save"}</span>
            </button>
          )}
        </>
      }
    >
      {loading ? (
        <div className="py-10 text-center text-xs text-secondary-sub">
          <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
          Loading...
        </div>
      ) : (
        <form id="add-visit-form" onSubmit={handleSubmit} className="space-y-4">
          {addSettings.length > 0 ? (
            <DynamicFormLayout
              settings={addSettings}
              formData={formData}
              isViewMode={isViewMode}
              onChange={handleFieldChange}
            />
          ) : (
            <FormAccordionSection title="General Information" defaultOpen={true}>
              {FALLBACK_FIELDS.map((field) => (
                <DynamicFormField
                  key={field.name}
                  field={field}
                  value={formData[field.name]}
                  disabled={isViewMode}
                  onChange={handleFieldChange}
                />
              ))}
            </FormAccordionSection>
          )}
        </form>
      )}
    </OffCanvas>
  );
}
