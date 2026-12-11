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
import { userCategoryGradeGetById, userCategoryGradeInsertUpdate } from "../services/UserCategoryGradeService";

interface AddUserCategoryGradeProps {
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

const DEFAULT_FORM: Record<string, unknown> = { userCategoryGradeID: 0, userCategoryGradeName: "", isActive: true };
const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "userCategoryGradeName", label: "Category Grade", type: "text", required: true },
  { name: "isActive", label: "Is Active", type: "checkbox" },
];

export default function AddUserCategoryGrade({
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
  sourceFormId = 18,
}: AddUserCategoryGradeProps) {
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
    if (selectedRow) setFormData({ ...DEFAULT_FORM, ...selectedRow });
    setLoading(true);
    Promise.all([
      userCategoryGradeGetById(recordIdToEdit),
      loadHeaderUdfValues({
        tableName: "UserCategoryGradeMaster",
        keyColumnName: "UserCategoryGradeMasterId",
        keyId: recordIdToEdit,
        settings: addSettings,
      }),
    ])
      .then(([res, udfValues]) => {
        if (res?.data && typeof res.data === "object") {
          setFormData({ ...DEFAULT_FORM, ...res.data, ...udfValues });
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load User Category Grade details");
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
      const gradeId = Number(formData.userCategoryGradeID ?? formData.userCategoryGradeId ?? recordIdToEdit ?? 0);
      const isActiveVal = Boolean(formData.isActive ?? true);
      const existingDetails = Array.isArray(formData.userCategoryGradeDetailInsertUpdateDetail)
        ? formData.userCategoryGradeDetailInsertUpdateDetail
        : [];
      const detailList =
        existingDetails.length > 0
          ? existingDetails
          : [
            {
              userCategoryGradeDetailID: 0,
              userCategoryGradeID: gradeId,
              userId: 0,
              cityCategoryId: 0,
              expenseTypeId: 0,
              controlModeId: 0,
              vehicleTypeId: 0,
              limit: Number(formData.limit ?? 0),
              isActive: isActiveVal,
            },
          ];

      const payload = {
        ...formData,
        userCategoryGradeID: gradeId,
        userCategoryGradeName: String(formData.userCategoryGradeName ?? formData.categoryName ?? ""),
        isActive: isActiveVal,
        sourceFormId: sourceFormId > 0 ? sourceFormId : 18,
        userCategoryGradeDetailInsertUpdateDetail: detailList,
        ...(udfPayload.hasUdf ? udfPayload : {}),
      };
      const res = await userCategoryGradeInsertUpdate(payload);
      if (res.code === 200) {
        const savedId = Number(res.data ?? gradeId ?? 0);
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "UserCategoryGradeMaster",
            keyColumnName: "UserCategoryGradeMasterId",
            keyId: savedId,
            settings: addSettings,
            formData,
          });
        }
        onSaveSuccess(res.message || "User Category Grade saved successfully");
      } else {
        onSaveError(res.message || "Failed to save User Category Grade");
      }
    } catch {
      onSaveError("Failed to save User Category Grade");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View User Category Grade" : recordIdToEdit ? "Edit User Category Grade" : "Add User Category Grade";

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
              form="add-userCategoryGrade-form"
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
        <form id="add-userCategoryGrade-form" onSubmit={handleSubmit} className="space-y-2">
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
