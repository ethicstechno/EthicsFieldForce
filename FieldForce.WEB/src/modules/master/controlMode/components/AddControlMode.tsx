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
import { useAuth } from "../../../../common/hooks/useAuth";
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { controlModeGetById, controlModeInsertUpdate } from "../services/ControlModeService";

interface AddControlModeProps {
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

const DEFAULT_FORM: Record<string, unknown> = { "controlModeID": 0, "controlModeName": "", "isActive": true };

const FALLBACK_FIELDS: FieldDefinition[] = [{ "name": "controlModeName", "label": "Control Mode Name", "type": "text", "required": true }, { "name": "isActive", "label": "Status", "type": "checkbox" }];

export default function AddControlMode({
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
  sourceFormId = 9,
}: AddControlModeProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);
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
      setFormData({ ...selectedRow });
    }
    setLoading(true);
    Promise.all([
      controlModeGetById(recordIdToEdit),
      loadHeaderUdfValues({
        tableName: "ControlModeMaster",
        keyColumnName: "ControlModeMasterId",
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
        if (!selectedRow) onSaveError("Failed to load Control Mode details");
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
      const effectiveSourceFormId = sourceFormId > 0 ? sourceFormId : 9;
      const submitBody = udfPayload.hasUdf
        ? { ...formData, ...udfPayload, userId, sourceFormId: effectiveSourceFormId }
        : { ...formData, userId, sourceFormId: effectiveSourceFormId };
      const raw = await controlModeInsertUpdate(submitBody);
      const res = (raw && typeof raw === "object" ? raw : {}) as {
        code?: number;
        message?: string;
        success?: boolean;
        returnMessage?: string;
        data?: unknown;
      };
      if (res.code === 200 || res.success === true) {
        const savedId = Number(
          (res.data && typeof res.data === "object"
            ? (res.data as Record<string, unknown>).controlModeID ??
            (res.data as Record<string, unknown>).controlModeMasterId
            : res.data) ??
          formData.controlModeID ??
          formData.controlModeMasterId ??
          recordIdToEdit ??
          0
        );
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "ControlModeMaster",
            keyColumnName: "ControlModeMasterId",
            keyId: savedId,
            settings: addSettings,
            formData,
            userId,
          });
        }
        onSaveSuccess(res.message || res.returnMessage || "Control Mode saved successfully");
      } else {
        onSaveError(res.message || res.returnMessage || "Failed to save Control Mode");
      }
    } catch {
      onSaveError("Failed to save Control Mode");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Control Mode" : recordIdToEdit ? "Edit Control Mode" : "Add Control Mode";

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
          {!isViewMode && true && (
            <button
              type="submit"
              form="add-controlMode-form"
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
        <form id="add-controlMode-form" onSubmit={handleSubmit} className="space-y-2">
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
