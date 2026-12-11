import { useState, useEffect, useRef, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner, faTrash } from "@fortawesome/free-solid-svg-icons";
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
import { tourPlanInsertUpdate } from "../services/TourPlanService";
import { normalizePlanDateToISO } from "./TourPlanCalendar";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
interface AddTourPlanProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  defaultPlanDate?: string;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  onRequestDelete?: (row: Record<string, unknown>) => void;
  isViewMode?: boolean;
  canEdit?: boolean;
  onSwitchToEdit?: () => void;
  addSettings?: ControlSettingItem[];
}

const DEFAULT_FORM: Record<string, unknown> = {
  tourPlanId: 0,
  planDate: "",
  accountMasterId: 0,
  accountName: "",
  cityId: 0,
  purpose: "",
  remarks: "",
};

const FALLBACK_FIELDS: FieldDefinition[] = [{ "name": "planDate", "label": "Selected Date", "type": "date", "required": true }, { "name": "purpose", "label": "Purpose", "type": "text" }, { "name": "remarks", "label": "Remarks", "type": "textarea" }];

export default function AddTourPlan({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  defaultPlanDate = "",
  onSaveSuccess,
  onSaveError,
  onRequestDelete,
  isViewMode = false,
  canEdit = false,
  onSwitchToEdit,
  addSettings = [],
}: AddTourPlanProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const loading = false;
  const [saving, setSaving] = useState(false);
  const partyCacheRef = useRef<Record<string, unknown>[] | null>(null);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      setFormData({
        ...DEFAULT_FORM,
        planDate: defaultPlanDate || "",
      });
      return;
    }
    if (selectedRow) {
      setFormData({
        ...selectedRow,
        planDate: normalizePlanDateToISO(selectedRow.planDate) || String(selectedRow.planDate ?? ""),
      });
    }
  }, [isOpen, recordIdToEdit, selectedRow, defaultPlanDate]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "accountMasterId" && value) {
      const targetId = Number(value);
      const applyParty = (list: Record<string, unknown>[]) => {
        const party = list.find((p) => Number(p.accountMasterId ?? 0) === targetId);
        if (!party) return;
        setFormData((prev) => ({
          ...prev,
          accountName: String(party.accountName ?? prev.accountName ?? ""),
          cityId: Number(prev.cityId || party.cityId || 0),
        }));
      };
      if (partyCacheRef.current) {
        applyParty(partyCacheRef.current);
      } else {
        void apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.PARTY_DEALER_LIST, {
          method: "POST",
          body: { userId },
        }).then((res) => {
          if (Array.isArray(res)) {
            partyCacheRef.current = res;
            applyParty(res);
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
    setSaving(true);
    try {
      const toNum = (v: unknown) => {
        if (v === "" || v === null || v === undefined) return 0;
        const n = Number(v);
        return Number.isNaN(n) ? 0 : n;
      };
      const normalizedForm: Record<string, unknown> = {
        ...formData,
        tourPlanId: toNum(formData.tourPlanId),
        accountMasterId: toNum(formData.accountMasterId),
        cityId: toNum(formData.cityId),
        planDate: normalizePlanDateToISO(formData.planDate) || String(formData.planDate ?? ""),
      };
      const udfPayload = buildUdfSqlPayload(addSettings, normalizedForm);
      const submitBody = udfPayload.hasUdf ? { ...normalizedForm, ...udfPayload, userId } : { ...normalizedForm, userId };
      const raw = await tourPlanInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
      };
      if (res.code === 200 || res.success === true) {
        onSaveSuccess(res.message || res.returnMessage || "Tour Plan saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Tour Plan");
      }
    } catch {
      onSaveError("Failed to save Tour Plan");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Tour Plan" : recordIdToEdit ? "Edit Tour Plan" : "Add Tour Plan";

  return (
    <OffCanvas
      isViewMode={isViewMode}
      canEdit={canEdit}
      onEdit={onSwitchToEdit}
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          {!isViewMode && Boolean(recordIdToEdit) && onRequestDelete && selectedRow && (
            <button
              type="button"
              onClick={() => onRequestDelete(selectedRow)}
              className="mr-auto px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FontAwesomeIcon icon={faTrash} />
              Delete
            </button>
          )}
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
              form="add-tourPlan-form"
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
        <form id="add-tourPlan-form" onSubmit={handleSubmit} className="space-y-2">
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
