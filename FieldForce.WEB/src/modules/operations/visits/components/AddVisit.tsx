import { useState, useEffect, useRef, type FormEvent } from "react";
import FormPageLayout from "../../../../common/components/forms/FormPageLayout";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload, loadHeaderUdfValues, saveHeaderUdfValues } from "../../../../common/utils/udfValueConvert";
import { calculateDistanceKM } from "../../../../common/utils/geoDistance";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import { useAuth } from "../../../../common/hooks/useAuth";
import { apiRequest } from "../../../../api/httpClient";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { getLastSyncLocation } from "../../attendance/services/AttendanceService";
import { getVisitFromPlace, visitGetById, visitInsertUpdate } from "../services/VisitService";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
interface AddVisitProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  initialData?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  canEdit?: boolean;
  onSwitchToEdit?: () => void;
  addSettings?: ControlSettingItem[];
  sourceFormId?: number;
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
  dayLogId: 0,
  previousVisitId: 0,
  mapKM: 0,
  latitude: 0,
  longitude: 0,
  location: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [{ "name": "accountName", "label": "Party / Account", "type": "text", "required": true }, { "name": "visitDate", "label": "Visit Date", "type": "text" }, { "name": "remarks", "label": "Remarks", "type": "textarea" }];

export default function AddVisit({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  initialData = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  canEdit = false,
  onSwitchToEdit,
  addSettings = [],
  sourceFormId = 205,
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
        ...(initialData ?? {}),
        startTime: nowTime,
        endTime: nowTime,
      });
      if (typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(6));
            const lng = Number(pos.coords.longitude.toFixed(6));
            let prevLat = Number(initialData?.fromPlaceLatitude ?? 0);
            let prevLng = Number(initialData?.fromPlaceLongitude ?? 0);
            let activeTripId = Number(initialData?.tripId ?? 0);
            let activeDayLogId = Number(initialData?.dayLogId ?? 0);
            let prevVisitId = Number(initialData?.previousVisitId ?? 0);

            if (userId > 0 && ((!activeTripId && !activeDayLogId) || !prevLat || !prevLng)) {
              try {
                const fromRes = await getVisitFromPlace(userId);
                const fromInfo = Array.isArray(fromRes) && fromRes.length > 0 ? fromRes[0] : null;
                if (fromInfo) {
                  activeTripId = activeTripId || Number(fromInfo.tripId ?? 0);
                  activeDayLogId = activeDayLogId || Number(fromInfo.dayLogId ?? 0);
                  prevVisitId = prevVisitId || Number(fromInfo.previousVisitId ?? 0);
                  prevLat = prevLat || Number(fromInfo.fromPlaceLatitude ?? fromInfo.tripFromPlaceLatitude ?? 0);
                  prevLng = prevLng || Number(fromInfo.fromPlaceLongitude ?? fromInfo.tripFromPlaceLongitude ?? 0);
                }
              } catch {
                // Fallback to last sync location below
              }
            }

            if (userId > 0 && ((!activeTripId && !activeDayLogId) || !prevLat || !prevLng)) {
              try {
                const syncRes = await getLastSyncLocation(userId);
                const info = Array.isArray(syncRes) && syncRes.length > 0 ? syncRes[0] : null;
                if (info) {
                  prevLat = prevLat || Number(info.lastSyncLatitude ?? 0);
                  prevLng = prevLng || Number(info.lastSyncLongitude ?? 0);
                  activeTripId = activeTripId || Number(info.tripId ?? 0);
                }
              } catch {
                // Ignore if last sync unavailable
              }
            }
            const mapKM = calculateDistanceKM(prevLat, prevLng, lat, lng);
            setFormData((prev) => ({
              ...prev,
              latitude: prev.latitude || lat,
              longitude: prev.longitude || lng,
              tripId: Number(prev.tripId || activeTripId || 0),
              dayLogId: Number(prev.dayLogId || activeDayLogId || 0),
              previousVisitId: Number(prev.previousVisitId || prevVisitId || 0),
              mapKM: Number(prev.mapKM || mapKM),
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
    Promise.all([
      visitGetById(recordIdToEdit, userId),
      loadHeaderUdfValues({
        tableName: "tblVisit",
        keyColumnName: "VisitId",
        keyId: recordIdToEdit,
        settings: addSettings,
      }),
    ])
      .then(([res, udfValues]) => {
        if (Array.isArray(res) && res.length > 0 && typeof res[0] === "object" && res[0] !== null) {
          setFormData({ ...(res[0] as Record<string, unknown>), ...udfValues });
        } else if (res && typeof res === "object" && "data" in res) {
          const payload = (res as { data?: unknown }).data;
          if (payload && typeof payload === "object") {
            setFormData({ ...(payload as Record<string, unknown>), ...udfValues });
          }
        } else if (res && typeof res === "object") {
          setFormData({ ...(res as Record<string, unknown>), ...udfValues });
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load Visit Management details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, initialData, userId, addSettings, onSaveError]);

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
        void apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.PARTY_DEALER_LIST, {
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
        dayLogId: toNum(formData.dayLogId),
        previousVisitId: toNum(formData.previousVisitId),
        mapKM: toNum(formData.mapKM),
        latitude: toNum(formData.latitude),
        longitude: toNum(formData.longitude),
        nextVisitDateTime,
        remakrs: formData.remarks ?? formData.remakrs ?? "",
        remarks: formData.remarks ?? formData.remakrs ?? "",
        sourceFormId: sourceFormId > 0 ? sourceFormId : 205,
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await visitInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
        visitId?: number;
        data?: unknown;
      };
      if (res.code === 200 || res.success === true) {
        const savedId = Number(
          res.visitId ??
            (res.data && typeof res.data === "object"
              ? (res.data as Record<string, unknown>).visitId
              : res.data) ??
            normalizedForm.visitId ??
            recordIdToEdit ??
            0
        );
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "tblVisit",
            keyColumnName: "VisitId",
            keyId: savedId,
            settings: addSettings,
            formData: normalizedForm,
            userId,
          });
        }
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

  const title = isViewMode ? "View Visit" : recordIdToEdit ? "Edit Visit" : "Add Visit";

  return (
    <FormPageLayout
      isOpen={isOpen}
      title={title}
      onClose={onClose}
      formId="add-visit-form"
      isViewMode={isViewMode}
      canEdit={canEdit}
      onEdit={onSwitchToEdit}
      loading={loading}
      saving={saving}
    >
      <form id="add-visit-form" onSubmit={handleSubmit} className="space-y-2">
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
    </FormPageLayout>
  );
}
