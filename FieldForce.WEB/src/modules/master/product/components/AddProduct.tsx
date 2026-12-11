import { useState, useEffect, type FormEvent, type ChangeEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSpinner, faUpload, faXmark } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../../../../common/components/OffCanvas";
import DynamicFormField, { type FieldDefinition } from "../../../../common/components/forms/DynamicFormField";
import DynamicFormLayout from "../../../../common/components/forms/DynamicFormLayout";
import FormAccordionSection from "../../../../common/components/forms/FormAccordionSection";
import { validateUdfForm } from "../../../../common/utils/udfValidationUtils";
import { buildUdfSqlPayload, loadHeaderUdfValues, saveHeaderUdfValues } from "../../../../common/utils/udfValueConvert";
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
  canEdit?: boolean;
  onSwitchToEdit?: () => void;
  addSettings?: ControlSettingItem[];
  sourceFormId?: number;
}

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const DEFAULT_FORM: Record<string, unknown> = {
  productId: 0,
  productGroupId: 0,
  productName: "",
  unit: "",
  altUnit: "",
  conversionFactor: 1,
  mrp: 0,
  salesPrice1: 0,
  salesPrice2: 0,
  imgFilePath: "",
  catalogueFilePath: "",
  isActive: true,
};
const FALLBACK_FIELDS: FieldDefinition[] = [
  { name: "productName", label: "Product Name", type: "text", required: true, maxLength: 100 },
  { name: "productGroupId", label: "Product Group", type: "number", required: true },
  { name: "unit", label: "Unit", type: "text", required: true },
  { name: "altUnit", label: "Alt. Unit", type: "text", required: true },
  { name: "conversionFactor", label: "Conversion Factor", type: "number", required: true },
  { name: "mrp", label: "MRP", type: "number" },
  { name: "salesPrice1", label: "Sales Price1", type: "number" },
  { name: "salesPrice2", label: "Sales Price2", type: "number" },
  { name: "isActive", label: "Active", type: "checkbox" },
];

export default function AddProduct({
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
  sourceFormId = 233,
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
    Promise.all([
      productGetById(recordIdToEdit),
      loadHeaderUdfValues({
        tableName: "ProductMaster",
        keyColumnName: "ProductMasterId",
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
        if (!selectedRow) onSaveError("Failed to load Product details");
      })
      .finally(() => setLoading(false));
  }, [isOpen, recordIdToEdit, selectedRow, addSettings, onSaveError]);

  const handleFieldChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (field: "imgFilePath" | "catalogueFilePath") => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onSaveError("Please select a valid image file.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      onSaveError("Image size must be 2 MB or less.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFormData((prev) => ({ ...prev, [field]: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;
    if (!String(formData.productName ?? "").trim()) {
      onSaveError("Product Name is required");
      return;
    }
    if (Number(formData.productGroupId ?? 0) <= 0) {
      onSaveError("Product Group is required");
      return;
    }
    if (!String(formData.unit ?? "").trim()) {
      onSaveError("Unit is required");
      return;
    }
    if (!String(formData.altUnit ?? "").trim()) {
      onSaveError("Alt. Unit is required");
      return;
    }
    if (Number(formData.conversionFactor ?? 0) <= 0) {
      onSaveError("Conversion Factor must be greater than 0");
      return;
    }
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
        unit: String(formData.unit ?? "").trim(),
        altUnit: String(formData.altUnit ?? "").trim(),
        conversionFactor: Number(formData.conversionFactor ?? 1),
        mrp: Number(formData.mrp ?? formData.rate ?? 0),
        salesPrice1: Number(formData.salesPrice1 ?? 0),
        salesPrice2: Number(formData.salesPrice2 ?? 0),
        imgFilePath: String(formData.imgFilePath ?? ""),
        catalogueFilePath: String(formData.catalogueFilePath ?? ""),
        isActive: Boolean(formData.isActive ?? true),
        sourceFormId: sourceFormId > 0 ? sourceFormId : 233,
        ...(udfPayload.hasUdf ? udfPayload : {}),
      };
      const res = await productInsertUpdate(payload);
      if (res.code === 200) {
        const savedId = Number(res.data ?? payload.productId ?? 0);
        if (savedId > 0) {
          await saveHeaderUdfValues({
            tableName: "ProductMaster",
            keyColumnName: "ProductMasterId",
            keyId: savedId,
            settings: addSettings,
            formData,
          });
        }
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
        <form id="add-product-form" onSubmit={handleSubmit} className="space-y-2">
          {addSettings.length > 0 ? (
            <DynamicFormLayout settings={addSettings} formData={formData} isViewMode={isViewMode} onChange={handleFieldChange} />
          ) : (
            <FormAccordionSection title="General Information" defaultOpen={true}>
              {FALLBACK_FIELDS.map((field) => (
                <DynamicFormField key={field.name} field={field} value={formData[field.name]} disabled={isViewMode} onChange={handleFieldChange} />
              ))}
            </FormAccordionSection>
          )}

          <FormAccordionSection title="Product & Catalogue Images" defaultOpen={true}>
            {(
              [
                { key: "imgFilePath", label: "Product Image (Max 2 MB)" },
                { key: "catalogueFilePath", label: "Catalogue Image (Max 2 MB)" },
              ] as const
            ).map(({ key, label }) => {
              const imgVal = String(formData[key] ?? "");
              return (
                <div key={key} className="col-span-12 md:col-span-6 space-y-2">
                  <label className="block text-xs font-medium text-secondary-body dark:text-slate-300">
                    {label}
                  </label>
                  {!isViewMode && (
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-dashed border-line dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-primary cursor-pointer text-xs text-secondary-body dark:text-slate-300 transition">
                      <FontAwesomeIcon icon={faUpload} className="text-primary text-[11px]" />
                      <span>{imgVal ? "Change Image" : "Upload Image"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange(key)}
                        className="hidden"
                      />
                    </label>
                  )}
                  {imgVal && (
                    <div className="relative inline-block mt-1">
                      <img
                        src={imgVal}
                        alt={label}
                        className="w-24 h-24 object-cover rounded-lg border border-line dark:border-slate-700 bg-slate-50"
                      />
                      {!isViewMode && (
                        <button
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, [key]: "" }))}
                          title="Remove image"
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center shadow hover:bg-rose-600"
                        >
                          <FontAwesomeIcon icon={faXmark} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </FormAccordionSection>
        </form>
      )}
    </OffCanvas>
  );
}
