import { useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCloudArrowUp, faImage, faRotate, faTrash } from "@fortawesome/free-solid-svg-icons";
import { API_CONFIG } from "../../config/api.config";
import {
  FormCheckbox,
  FormDate,
  FormInput,
  FormMultiSelect,
  FormPhoneInput,
  FormRadio,
  FormSelect,
  FormTextarea,
  FormToggle,
} from "../Forms";

export interface FieldDefinition {
  name: string;
  label: string;
  type:
  | "text"
  | "number"
  | "email"
  | "password"
  | "textarea"
  | "checkbox"
  | "toggle"
  | "date"
  | "datetime"
  | "time"
  | "select"
  | "multiselect"
  | "radio"
  | "phone"
  | "file"
  | "button";
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  options?: { label: string; value: string | number }[];
}

interface DynamicFormFieldProps {
  field: FieldDefinition;
  value: unknown;
  disabled?: boolean;
  onChange: (name: string, value: unknown) => void;
}

function ImageUploadCard({
  field,
  value,
  disabled,
  onChange,
}: {
  field: FieldDefinition;
  value: string;
  disabled: boolean;
  onChange: (name: string, value: unknown) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file?: File) => {
    if (!file || disabled) return;
    const reader = new FileReader();
    reader.onload = () => onChange(field.name, String(reader.result ?? ""));
    reader.readAsDataURL(file);
  };

  const cleanValue = value && value !== "null" && value !== "undefined" ? value.trim() : "";
  const resolvedSrc = !cleanValue
    ? ""
    : cleanValue.startsWith("data:") || cleanValue.startsWith("http://") || cleanValue.startsWith("https://")
      ? cleanValue
      : `${API_CONFIG.baseUrl.replace(/\/$/, "")}/${cleanValue.replace(/^\/+/, "")}`;
  const hasPreview = Boolean(resolvedSrc);

  return (
    <div className="space-y-1.5">
      <label className="block text-[12px] font-semibold text-gray-700 dark:text-slate-300">
        {field.label}
        {field.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        disabled={disabled}
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
        className="hidden"
      />

      {hasPreview ? (
        <div className="rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="relative h-28 bg-slate-100 dark:bg-slate-800">
            <img src={resolvedSrc} alt={field.label} className="w-full h-full object-cover" />
          </div>
          {!disabled && (
            <div className="px-2.5 py-1.5 flex items-center justify-between border-t border-line/70 dark:border-slate-800 text-[11px]">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <FontAwesomeIcon icon={faRotate} className="text-[10px]" />
                Change
              </button>
              <button
                type="button"
                onClick={() => onChange(field.name, "")}
                className="inline-flex items-center gap-1 font-semibold text-rose-500 hover:underline"
              >
                <FontAwesomeIcon icon={faTrash} className="text-[10px]" />
                Remove
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => {
            if (!disabled && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`rounded-xl border-2 border-dashed p-2 flex flex-col items-center justify-center gap-1.5 text-center transition min-h-[116px] ${disabled
              ? "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 opacity-60 cursor-not-allowed"
              : dragging
                ? "border-primary bg-primary/5 cursor-pointer"
                : "border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 hover:border-primary/60 hover:bg-primary/[0.03] cursor-pointer"
            }`}
        >
          <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <FontAwesomeIcon icon={disabled ? faImage : faCloudArrowUp} className="text-sm" />
          </div>
          <div className="text-[11px] text-gray-700 dark:text-slate-200">
            {disabled ? (
              <span className="text-secondary-sub">No image uploaded</span>
            ) : (
              <>
                <span className="font-semibold text-primary">Click to upload</span>{" "}
                <span className="text-secondary-sub">or drag & drop</span>
              </>
            )}
          </div>
          {!disabled && (
            <div className="text-[10px] text-secondary-hint">PNG, JPG, WEBP</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DynamicFormField({
  field,
  value,
  disabled = false,
  onChange,
}: DynamicFormFieldProps) {
  switch (field.type) {
    case "file": {
      return (
        <ImageUploadCard
          field={field}
          value={String(value ?? "")}
          disabled={disabled}
          onChange={onChange}
        />
      );
    }
    case "button":
      return (
        <div className="pt-5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(field.name, Date.now())}
            className="px-3.5 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold transition disabled:opacity-50"
          >
            {field.label}
          </button>
        </div>
      );

    case "checkbox":
      return (
        <FormCheckbox
          name={field.name}
          label={field.label}
          checked={Boolean(value)}
          disabled={disabled}
          onChange={(checked) => onChange(field.name, checked)}
        />
      );

    case "toggle":
      return (
        <FormToggle
          name={field.name}
          label={field.label}
          checked={Boolean(value)}
          disabled={disabled}
          onChange={(checked) => onChange(field.name, checked)}
        />
      );

    case "textarea":
      return (
        <FormTextarea
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          maxLength={field.maxLength}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          onChange={(val) => onChange(field.name, val)}
        />
      );

    case "select":
      return (
        <FormSelect
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          value={String(value ?? "")}
          options={field.options || []}
          placeholder={field.placeholder || `Select ${field.label}`}
          onChange={(val) => onChange(field.name, val)}
        />
      );

    case "multiselect":
      return (
        <FormMultiSelect
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          value={Array.isArray(value) ? value.map(String) : String(value ?? "")}
          options={field.options || []}
          placeholder={field.placeholder || `Select ${field.label}`}
          onChange={(val) => onChange(field.name, val)}
        />
      );

    case "radio":
      return (
        <FormRadio
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          value={String(value ?? "")}
          options={field.options || []}
          onChange={(val) => onChange(field.name, val)}
        />
      );

    case "date":
    case "datetime":
      return (
        <FormDate
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          includeTime={field.type === "datetime"}
          value={String(value ?? "")}
          onChange={(val) => onChange(field.name, val)}
        />
      );

    case "time":
      return (
        <FormInput
          type="time"
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          onChange={(val) => onChange(field.name, val)}
        />
      );

    case "phone":
      return (
        <FormPhoneInput
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          maxLength={field.maxLength}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          onChange={(val) => onChange(field.name, val)}
        />
      );

    case "number":
      return (
        <FormInput
          type="number"
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          value={value === null || value === undefined ? "" : String(value)}
          placeholder={field.placeholder}
          onChange={(val) => {
            if (val === "") {
              onChange(field.name, "");
              return;
            }
            if (field.maxLength && field.maxLength > 0 && val.replace(/[^0-9]/g, "").length > field.maxLength) {
              return;
            }
            onChange(field.name, Number(val));
          }}
        />
      );

    case "email":
    case "password":
    case "text":
    default:
      return (
        <FormInput
          type={field.type === "email" ? "email" : field.type === "password" ? "password" : "text"}
          name={field.name}
          label={field.label}
          required={field.required}
          disabled={disabled}
          maxLength={field.maxLength}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          onChange={(val) => onChange(field.name, val)}
        />
      );
  }
}
