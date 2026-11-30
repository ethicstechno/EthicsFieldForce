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
import type { ControlSettingItem } from "../../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { productGetById, productInsertUpdate } from "../services/ProductService";

interface AddProductProps {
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
  productId: 0,
  productGroupId: 0,
  productName: "",
  unit: "",
  mrp: 0,
  salesPrice1: 0,
  isActive: true,
};
const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "productName", label: "Product Name", type: "text", required: true },
  { name: "unit", label: "Unit", type: "text" },
  { name: "mrp", label: "MRP", type: "number" },
  { name: "isActive", label: "Is Active", type: "checkbox" },
];

export default function AddProduct({
  isOpen,
  onClose,
  recordIdToEdit,
  selectedRow = null,
  onSaveSuccess,
  onSaveError,
  isViewMode = false,
  addSettings = [],
}: AddProductProps) {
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
    productGetById(recordIdToEdit)
      .then((res) => {
        if (res?.data && typeof res.data === "object") {
          setFormData({ ...DEFAULT_FORM, ...res.data });
        }
      })
      .catch(() => {
        if (!selectedRow) onSaveError("Failed to load Product details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, onSaveError]);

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
        productId: Number(formData.productId ?? recordIdToEdit ?? 0),
        productGroupId: Number(formData.productGroupId ?? 0),
        mrp: Number(formData.mrp ?? formData.rate ?? 0),
        salesPrice1: Number(formData.salesPrice1 ?? 0),
        isActive: Boolean(formData.isActive ?? true),
        ...(udfPayload.hasUdf ? udfPayload : {}),
      };
      const res = await productInsertUpdate(payload);
      if (res.code === 200) {
        onSaveSuccess(res.message || "Product saved successfully");
      } else {
        onSaveError(res.message || "Failed to save Product");
      }
    } catch {
      onSaveError("Failed to save Product");
    } finally {
      setSaving(false);
    }
  };

  const title = isViewMode ? "View Product" : recordIdToEdit ? "Edit Product" : "Add Product";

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
          {!isViewMode && (
            <button
              type="submit"
              form="add-product-form"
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
        <form id="add-product-form" onSubmit={handleSubmit} className="space-y-4">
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
