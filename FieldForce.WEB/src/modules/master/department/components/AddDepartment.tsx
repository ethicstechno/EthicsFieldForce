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
import type { DepartmentRequest } from "../types/Department.types";
import { departmentGetById, departmentInsertUpdate } from "../services/DepartmentService";

interface AddDepartmentProps {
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
  departmentID: 0,
  departmentName: "",
  isActive: true,
};

const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "departmentName", label: "Department Name", type: "text", required: true, placeholder: "Enter department name" },
  { name: "isActive", label: "Status", type: "checkbox" },
];

export default function AddDepartment({
  isOpen,
  onClose,
  recordIdToEdit,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  canEdit = false,
  onSwitchToEdit,
  addSettings = [],
  sourceFormId = 7,
}: AddDepartmentProps) {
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
      departmentGetById(recordIdToEdit),
      loadHeaderUdfValues({
        tableName: "DepartmentMaster",
        keyColumnName: "DepartmentMasterId",
        keyId: recordIdToEdit,
        settings: addSettings,
      }),
    ])
      .then(([res, udfValues]) => {
        if (res.code === 200 && res.data) {
          setFormData({
            ...res.data,
            ...udfValues,
            departmentID: Number(res.data.departmentID ?? recordIdToEdit),
            departmentName: String(res.data.departmentName ?? ""),
            isActive: Boolean(res.data.isActive ?? true),
          });
        }
      })
      .catch(() => onSaveError("Failed to load department details"))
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
      const payload: DepartmentRequest = {
        ...(formData as unknown as DepartmentRequest),
        departmentID: Number(formData.departmentID ?? recordIdToEdit ?? 0),
        isActive: Boolean(formData.isActive ?? true),
        sourceFormId: sourceFormId > 0 ? sourceFormId : 7,
      };
      const res = await departmentInsertUpdate(payload);
      if (res.code === 200) {
        const savedId = Number(res.data ?? formData.departmentID ?? recordIdToEdit ?? 0);
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "DepartmentMaster",
            keyColumnName: "DepartmentMasterId",
            keyId: savedId,
            settings: addSettings,
            formData,
          });
        }
        onSaveSuccess(res.message || "Department saved successfully");
      } else {
        onSaveError(res.message || "Failed to save department");
      }
    } catch {
      onSaveError("Failed to save department");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode
    ? "View Department"
    : recordIdToEdit
      ? "Edit Department"
      : "Add Department";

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
              form="add-department-form"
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
        <form id="add-department-form" onSubmit={handleSubmit} className="space-y-2">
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
