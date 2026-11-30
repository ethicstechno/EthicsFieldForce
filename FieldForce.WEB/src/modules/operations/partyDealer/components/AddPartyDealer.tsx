import { useState, useEffect, type FormEvent } from "react";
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
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { partyDealerGetById, partyDealerInsertUpdate } from "../services/PartyDealerService";

interface AddPartyDealerProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  addSettings?: ControlSettingItem[];
}

const DEFAULT_FORM: Record<string, unknown> = {
  accountMasterId: 0,
  accountName: "",
  contactPersonName: "",
  phoneNo: "",
  email: "",
  address: "",
  isActive: true,
  latitude: 0,
  longitude: 0,
  location: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [{"name":"accountName","label":"Party / Dealer Name","type":"text","required":true},{"name":"contactPersonName","label":"Contact Person","type":"text"},{"name":"phoneNo","label":"Phone No","type":"text"},{"name":"email","label":"Email","type":"text"},{"name":"address","label":"Address","type":"textarea"}];

export default function AddPartyDealer({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  addSettings = [],
}: AddPartyDealerProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      setFormData({
        ...DEFAULT_FORM,
        handledByUserId: userId || 0,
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
            // Ignore geolocation permission/timeout errors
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
    partyDealerGetById(recordIdToEdit, userId)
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
        if (!selectedRow) onSaveError("Failed to load Party / Dealer details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, userId, onSaveError]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    setSaving(true);
    try {
      const toNum = (v: unknown) => {
        if (v === "" || v === null || v === undefined) return 0;
        const n = Number(v);
        return Number.isNaN(n) ? 0 : n;
      };
      const normalizedForm: Record<string, unknown> = {
        ...formData,
        categoryMasterId: toNum(formData.categoryMasterId),
        cityId: toNum(formData.cityId),
        ddmRegionId: toNum(formData.ddmRegionId),
        ddmIndustryTypeId: toNum(formData.ddmIndustryTypeId),
        ddmReferenceSourceId: toNum(formData.ddmReferenceSourceId),
        handledByUserId: toNum(formData.handledByUserId) || userId || 0,
        remakrs: formData.remarks ?? formData.remakrs ?? "",
        remarks: formData.remarks ?? formData.remakrs ?? "",
        isActive: formData.isActive !== undefined ? Boolean(formData.isActive) : true,
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await partyDealerInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
      };
      if (res.code === 200 || res.success === true) {
        onSaveSuccess(res.message || res.returnMessage || "Party / Dealer saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Party / Dealer");
      }
    } catch {
      onSaveError("Failed to save Party / Dealer");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Party / Dealer" : recordIdToEdit ? "Edit Party / Dealer" : "Add Party / Dealer";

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
              form="add-partyDealer-form"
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
        <form id="add-partyDealer-form" onSubmit={handleSubmit} className="space-y-4">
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
