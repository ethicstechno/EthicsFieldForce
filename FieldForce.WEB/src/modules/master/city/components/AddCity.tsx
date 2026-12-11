import { useState, useEffect, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload, loadHeaderUdfValues, saveHeaderUdfValues } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { cityGetById, cityInsertUpdate } from "../services/CityService";

interface AddCityProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  selectedRow?: Record<string, unknown> | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  canEdit?: boolean;
  onSwitchToEdit?: () => void;
  addSettings?: ControlSettingItem[];
  sourceFormId?: number;
}

const DEFAULT_FORM: Record<string, unknown> = { cityID: 0, stateID: 0, zoneID: 0, cityCategoryID: 0, cityName: "", isActive: true };
const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "stateID", label: "State ID", type: "number", required: true },
  { name: "cityName", label: "City Name", type: "text", required: true },
  { name: "isActive", label: "Is Active", type: "checkbox" },
];

export default function AddCity({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  canEdit = false,
  onSwitchToEdit,
  addSettings = [],
  sourceFormId = 16,
}: AddCityProps) {
  const [formData, setFormData] = useState<Record<string, unknown>>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useTransactionUdfFormulas(addSettings, formData, setFormData);

  useEffect(() => {
    if (!isOpen) return;
    if (!recordIdToEdit) {
      setFormData(DEFAULT_FORM);
      return;
    }
    if (selectedRow) {
      const zoneVal = Number(selectedRow.zoneID ?? selectedRow.zoneId ?? selectedRow.stateZoneID ?? selectedRow.stateZoneId ?? 0);
      setFormData({ ...DEFAULT_FORM, ...selectedRow, zoneID: zoneVal });
    }
    setLoading(true);
    Promise.all([
      cityGetById(recordIdToEdit),
      loadHeaderUdfValues({
        tableName: "CityMaster",
        keyColumnName: "CityMasterId",
        keyId: recordIdToEdit,
        settings: addSettings,
      }),
    ])
      .then(([res, udfValues]) => {
        if (res?.data && typeof res.data === "object") {
          const d = res.data as Record<string, unknown>;
          const zoneVal = Number(d.zoneID ?? d.zoneId ?? d.stateZoneID ?? d.stateZoneId ?? 0);
          setFormData({ ...DEFAULT_FORM, ...d, zoneID: zoneVal, ...udfValues });
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load City details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, addSettings, onSaveError]);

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
      const udfPayload = buildUdfSqlPayload(addSettings, formData);
      const payload = {
        ...formData,
        cityID: Number(formData.cityID ?? formData.cityId ?? recordIdToEdit ?? 0),
        stateID: Number(formData.stateID ?? formData.stateId ?? 0),
        zoneID: Number(formData.zoneID ?? formData.zoneId ?? formData.stateZoneID ?? formData.stateZoneId ?? 0),
        cityCategoryID: Number(formData.cityCategoryID ?? formData.cityCategoryId ?? 0),
        isActive: Boolean(formData.isActive ?? true),
        sourceFormId: sourceFormId > 0 ? sourceFormId : 16,
        ...(udfPayload.hasUdf ? udfPayload : {}),
      };
      const res = await cityInsertUpdate(payload);
      if (res.code === 200) {
        const savedId = Number(res.data ?? payload.cityID ?? 0);
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "CityMaster",
            keyColumnName: "CityMasterId",
            keyId: savedId,
            settings: addSettings,
            formData,
          });
        }
        onSaveSuccess(res.message || "City saved successfully");
      } else {
        onSaveError(res.message || "Failed to save City");
      }
    } catch {
      onSaveError("Failed to save City");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View City" : recordIdToEdit ? "Edit City" : "Add City";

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
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {isViewMode ? "Close" : "Cancel"}
          </button>
          {!isViewMode && (
            <button
              type="submit"
              form="add-city-form"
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
        <form id="add-city-form" onSubmit={handleSubmit} className="space-y-2">
          {addSettings.length > 0 ? (
            <DynamicFormLayout settings={addSettings} formData={formData} isViewMode={isViewMode} onChange={handleFieldChange} />
          ) : (
            <FormAccordionSection title="General Information" defaultOpen={true}>
              {FALLBACK_FIELDS.map((field) => (
                <DynamicFormField key={field.name} field={field} value={formData[field.name]} disabled={isViewMode} onChange={handleFieldChange} />
              ))}
            </FormAccordionSection>
          )}
        </form>
      )}
    </OffCanvas>
  );
}
