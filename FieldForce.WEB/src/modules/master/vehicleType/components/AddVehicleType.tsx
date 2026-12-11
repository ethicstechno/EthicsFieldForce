import { useState, useEffect, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { loadHeaderUdfValues, saveHeaderUdfValues } from "../../../../common/utils/udfValueConvert";
import { useTransactionUdfFormulas } from "../../../../common/hooks/useTransactionUdfFormulas";
import type { ControlSettingItem } from "../../../settings/usecontrolsettings/types/ControlSetting.types";
import type { VehicleTypeRequest } from "../types/VehicleType.types";
import { vehicleTypeGetById, vehicleTypeInsertUpdate } from "../services/VehicleTypeService";

interface AddVehicleTypeProps {
  isOpen: boolean;
  onClose: () => void;
  recordIdToEdit: number | null;
  onSaveSuccess: (message: string) => void;
  onSaveError: (message: string) => void;
  isViewMode?: boolean;
  canEdit?: boolean;
  onSwitchToEdit?: () => void;
  addSettings?: ControlSettingItem[];
  sourceFormId?: number;
}

const DEFAULT_FORM: Record<string, unknown> = {
  vehicleTypeID: 0,
  vehicleTypeName: "",
  isActive: true,
};

const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "vehicleTypeName", label: "Vehicle Type Name", type: "text", required: true, placeholder: "Enter vehicle type name" },
  { name: "isActive", label: "Status", type: "checkbox" },
];

export default function AddVehicleType({
  isOpen,
  onClose,
  recordIdToEdit,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  canEdit = false,
  onSwitchToEdit,
  addSettings = [],
  sourceFormId = 6,
}: AddVehicleTypeProps) {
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

    setLoading(true);
    Promise.all([
      vehicleTypeGetById(recordIdToEdit),
      loadHeaderUdfValues({
        tableName: "VehicleTypeMaster",
        keyColumnName: "VehicleTypeMasterId",
        keyId: recordIdToEdit,
        settings: addSettings,
      }),
    ])
      .then(([res, udfValues]) => {
        if (res.code === 200 && res.data) {
          setFormData({
            ...res.data,
            ...udfValues,
            vehicleTypeID: Number(res.data.vehicleTypeID ?? recordIdToEdit),
            vehicleTypeName: String(res.data.vehicleTypeName ?? ""),
            isActive: Boolean(res.data.isActive ?? true),
          });
        }
      })
      .catch(() => onSaveError("Failed to load vehicle type details"))
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, addSettings, onSaveError]);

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
      const payload: VehicleTypeRequest = {
        ...(formData as unknown as VehicleTypeRequest),
        vehicleTypeID: Number(formData.vehicleTypeID ?? recordIdToEdit ?? 0),
        isActive: Boolean(formData.isActive ?? true),
        sourceFormId: sourceFormId > 0 ? sourceFormId : 6,
      };
      const res = await vehicleTypeInsertUpdate(payload);
      if (res.code === 200) {
        const savedId = Number(res.data ?? formData.vehicleTypeID ?? recordIdToEdit ?? 0);
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "VehicleTypeMaster",
            keyColumnName: "VehicleTypeMasterId",
            keyId: savedId,
            settings: addSettings,
            formData,
          });
        }
        onSaveSuccess(res.message || "Vehicle Type saved successfully");
      } else {
        onSaveError(res.message || "Failed to save vehicle type");
      }
    } catch {
      onSaveError("Failed to save vehicle type");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode
    ? "View Vehicle Type"
    : recordIdToEdit
      ? "Edit Vehicle Type"
      : "Add Vehicle Type";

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
              form="add-vehicletype-form"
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
        <form id="add-vehicletype-form" onSubmit={handleSubmit} className="space-y-2">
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
