import React, { useState, useRef, useEffect, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faChevronDown,
  faCheck,
  faXmark,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";

export interface FormOption {
  label: string;
  value: string | number;
}

export interface FormBaseProps {
  label?: React.ReactNode;
  className?: string;
  tabIndex?: number;
  id?: string;
  name?: string;
  required?: boolean;
  error?: string | boolean;
}

const INPUT_BASE =
  "w-full px-3 py-1.5 rounded-lg border text-[13px] bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed";

function borderClass(error?: string | boolean) {
  return error
    ? "border-red-400 focus:border-red-500"
    : "border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 focus:border-primary";
}

function FieldLabel({
  htmlFor,
  label,
  required,
}: {
  htmlFor?: string;
  label?: React.ReactNode;
  required?: boolean;
}) {
  if (!label) return null;
  return (
    <label
      htmlFor={htmlFor}
      className="text-[12px] font-semibold text-gray-700 dark:text-slate-300 flex items-center gap-1"
    >
      <span>{label}</span>
      {required && <span className="text-red-500">*</span>}
    </label>
  );
}

// ============================================================================
// 1. FormInput (text, number, email, password, etc.)
// ============================================================================
export interface FormInputProps extends FormBaseProps {
  value: string | number;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  disabled?: boolean;
  maxLength?: number;
  step?: string;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  inputClassName?: string;
}

export function FormInput({
  label,
  type = "text",
  step,
  value,
  onChange,
  placeholder,
  disabled = false,
  maxLength,
  onBlur,
  tabIndex,
  className = "",
  id,
  name,
  required,
  error,
  inputClassName = "",
}: FormInputProps) {
  const uniqueId = id || name || undefined;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      <FieldLabel htmlFor={uniqueId} label={label} required={required} />
      <div className="relative w-full">
        <input
          id={uniqueId}
          name={name}
          type={inputType}
          step={step}
          value={type === "file" ? undefined : value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          maxLength={maxLength}
          tabIndex={tabIndex}
          autoComplete={isPassword ? "new-password" : "off"}
          className={`${INPUT_BASE} ${borderClass(error)} ${isPassword ? "pr-9" : ""} ${inputClassName}`}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((p) => !p)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {typeof error === "string" && error && (
        <span className="text-[11px] text-red-500">{error}</span>
      )}
    </div>
  );
}

// ============================================================================
// 2. FormPhoneInput
// ============================================================================
export interface FormPhoneInputProps extends FormBaseProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function FormPhoneInput({
  label,
  value,
  onChange,
  placeholder = "Enter phone number",
  className = "",
  disabled = false,
  id,
  name,
  required,
  error,
}: FormPhoneInputProps) {
  const uniqueId = id || name || undefined;
  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      <FieldLabel htmlFor={uniqueId} label={label} required={required} />
      <input
        id={uniqueId}
        name={name}
        type="tel"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={`${INPUT_BASE} ${borderClass(error)}`}
      />
    </div>
  );
}

// ============================================================================
// 3. FormSearch
// ============================================================================
export interface FormSearchProps extends FormBaseProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function FormSearch({
  label,
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  disabled = false,
  id,
  name,
}: FormSearchProps) {
  const uniqueId = id || name || undefined;
  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      <FieldLabel htmlFor={uniqueId} label={label} />
      <div className="relative w-full">
        <FontAwesomeIcon
          icon={faSearch}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"
        />
        <input
          id={uniqueId}
          name={name}
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`${INPUT_BASE} ${borderClass()} pl-8 pr-8`}
        />
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. FormSelect (Searchable single-select dropdown)
// ============================================================================
export interface FormSelectProps extends FormBaseProps {
  value: string | number;
  onChange: (val: string) => void;
  options: FormOption[];
  placeholder?: string;
  disabled?: boolean;
  showSearch?: boolean;
  showPlaceholderOption?: boolean;
}

const INITIAL_OPTION_LIMIT = 20;
const OPTION_LOAD_STEP = 10;

export function FormSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "Select option",
  disabled = false,
  className = "",
  id,
  name,
  required,
  error,
}: FormSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_OPTION_LIMIT);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const selected = options.find((o) => String(o.value) === String(value ?? ""));
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  const visibleOptions = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );
  const hasMore = visibleCount < filtered.length;

  const loadMore = () => {
    setVisibleCount((prev) => Math.min(prev + OPTION_LOAD_STEP, filtered.length));
  };

  const handleListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!hasMore) return;
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) {
      loadMore();
    }
  };

  return (
    <div ref={containerRef} className={`relative flex flex-col gap-1 w-full ${className}`}>
      <FieldLabel htmlFor={id || name} label={label} required={required} />
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => {
          setOpen((p) => {
            const next = !p;
            if (next) setVisibleCount(INITIAL_OPTION_LIMIT);
            return next;
          });
          setQuery("");
        }}
        className={`${INPUT_BASE} ${borderClass(error)} flex items-center justify-between text-left`}
      >
        <span className={selected ? "" : "text-gray-400 dark:text-slate-500"}>
          {selected ? selected.label : placeholder}
        </span>
        <FontAwesomeIcon icon={faChevronDown} className="h-3 w-3 text-gray-400" />
      </button>

      {open && !disabled && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg overflow-hidden">
          {options.length > 5 && (
            <div className="p-1.5 border-b border-gray-100 dark:border-slate-800">
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(INITIAL_OPTION_LIMIT);
                }}
                placeholder="Search..."
                className="w-full px-2.5 py-1 text-xs rounded border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
              />
            </div>
          )}
          <div className="max-h-52 overflow-y-auto" onScroll={handleListScroll}>
            {visibleOptions.length === 0 ? (
              <div className="px-3 py-2 text-xs text-gray-400">No options</div>
            ) : (
              <>
                {visibleOptions.map((opt) => {
                  const isSel = String(opt.value) === String(value ?? "");
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChange(String(opt.value));
                        setOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                        isSel ? "bg-primary/5 text-primary font-semibold" : ""
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isSel && <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />}
                    </button>
                  );
                })}
                {hasMore && (
                  <button
                    type="button"
                    onClick={loadMore}
                    className="w-full px-3 py-1.5 text-center text-[11px] font-medium text-primary hover:bg-slate-50 dark:hover:bg-slate-800 border-t border-gray-100 dark:border-slate-800"
                  >
                    Showing {visibleOptions.length} of {filtered.length} — Load {Math.min(OPTION_LOAD_STEP, filtered.length - visibleOptions.length)} more
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. FormMultiSelect (comma-separated string or string[])
// ============================================================================
export interface FormMultiSelectProps extends FormBaseProps {
  value: string | string[];
  onChange: (val: string) => void;
  options: FormOption[];
  placeholder?: string;
  disabled?: boolean;
}

export function FormMultiSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "Select options",
  disabled = false,
  className = "",
  id,
  name,
  required,
  error,
}: FormMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_OPTION_LIMIT);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const selectedValues = useMemo(
    () =>
      Array.isArray(value)
        ? value.map(String)
        : String(value ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
    [value]
  );

  const visibleOptions = useMemo(
    () => options.slice(0, visibleCount),
    [options, visibleCount]
  );
  const hasMore = visibleCount < options.length;

  const loadMore = () => {
    setVisibleCount((prev) => Math.min(prev + OPTION_LOAD_STEP, options.length));
  };

  const handleListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!hasMore) return;
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) {
      loadMore();
    }
  };

  const toggleVal = (val: string) => {
    const next = selectedValues.includes(val)
      ? selectedValues.filter((v) => v !== val)
      : [...selectedValues, val];
    onChange(next.join(","));
  };

  return (
    <div ref={containerRef} className={`relative flex flex-col gap-1 w-full ${className}`}>
      <FieldLabel htmlFor={id || name} label={label} required={required} />
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() =>
          setOpen((p) => {
            const next = !p;
            if (next) setVisibleCount(INITIAL_OPTION_LIMIT);
            return next;
          })
        }
        className={`${INPUT_BASE} ${borderClass(error)} flex items-center justify-between text-left min-h-[34px]`}
      >
        <span className={selectedValues.length > 0 ? "truncate" : "text-gray-400 dark:text-slate-500"}>
          {selectedValues.length > 0
            ? selectedValues
                .map((v) => options.find((o) => String(o.value) === v)?.label ?? v)
                .join(", ")
            : placeholder}
        </span>
        <FontAwesomeIcon icon={faChevronDown} className="h-3 w-3 text-gray-400 shrink-0 ml-2" />
      </button>

      {open && !disabled && (
        <div
          onScroll={handleListScroll}
          className="absolute z-50 top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg max-h-52 overflow-y-auto"
        >
          {visibleOptions.length === 0 ? (
            <div className="px-3 py-2 text-xs text-gray-400">No options</div>
          ) : (
            <>
              {visibleOptions.map((opt) => {
                const v = String(opt.value);
                const isSel = selectedValues.includes(v);
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => toggleVal(v)}
                    className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                      isSel ? "bg-primary/5 text-primary font-semibold" : ""
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSel && <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />}
                  </button>
                );
              })}
              {hasMore && (
                <button
                  type="button"
                  onClick={loadMore}
                  className="w-full px-3 py-1.5 text-center text-[11px] font-medium text-primary hover:bg-slate-50 dark:hover:bg-slate-800 border-t border-gray-100 dark:border-slate-800"
                >
                  Showing {visibleOptions.length} of {options.length} — Load {Math.min(OPTION_LOAD_STEP, options.length - visibleOptions.length)} more
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. FormDate & FormDateRange
// ============================================================================
export interface FormDateProps extends FormBaseProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  includeTime?: boolean;
}

export function FormDate({
  label,
  value,
  onChange,
  disabled = false,
  includeTime = false,
  className = "",
  id,
  name,
  required,
  error,
}: FormDateProps) {
  const uniqueId = id || name || undefined;
  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      <FieldLabel htmlFor={uniqueId} label={label} required={required} />
      <input
        id={uniqueId}
        name={name}
        type={includeTime ? "datetime-local" : "date"}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required={required}
        className={`${INPUT_BASE} ${borderClass(error)}`}
      />
    </div>
  );
}

export interface FormDateRangeProps {
  label?: React.ReactNode;
  fromDate: string;
  toDate: string;
  onChange: (range: { fromDate: string; toDate: string }) => void;
  disabled?: boolean;
  className?: string;
}

export function FormDateRange({
  label,
  fromDate,
  toDate,
  onChange,
  disabled = false,
  className = "",
}: FormDateRangeProps) {
  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      <FieldLabel label={label} />
      <div className="grid grid-cols-2 gap-2">
        <input
          type="date"
          value={fromDate}
          disabled={disabled}
          onChange={(e) => onChange({ fromDate: e.target.value, toDate })}
          className={`${INPUT_BASE} ${borderClass()}`}
        />
        <input
          type="date"
          value={toDate}
          disabled={disabled}
          onChange={(e) => onChange({ fromDate, toDate: e.target.value })}
          className={`${INPUT_BASE} ${borderClass()}`}
        />
      </div>
    </div>
  );
}

// ============================================================================
// 7. FormRadio, FormCheckbox, FormToggle
// ============================================================================
export interface FormRadioProps extends FormBaseProps {
  value?: string | number;
  checked?: boolean;
  onChange: (val?: any) => void;
  options?: FormOption[];
  disabled?: boolean;
}

export function FormRadio({
  label,
  value,
  checked,
  onChange,
  options = [],
  disabled = false,
  className = "",
  name,
  required,
}: FormRadioProps) {
  if (options.length === 0 && checked !== undefined) {
    return (
      <label className={`inline-flex items-center gap-1.5 text-xs text-gray-700 dark:text-slate-300 cursor-pointer ${className}`}>
        <input
          type="radio"
          name={name}
          checked={checked}
          disabled={disabled}
          onChange={() => onChange(true)}
          className="text-primary focus:ring-primary"
        />
        {label && <span>{label}</span>}
      </label>
    );
  }
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      <FieldLabel label={label} required={required} />
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="inline-flex items-center gap-1.5 text-xs text-gray-700 dark:text-slate-300 cursor-pointer"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={String(value) === String(opt.value)}
              disabled={disabled}
              onChange={() => onChange(String(opt.value))}
              className="text-primary focus:ring-primary"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export interface FormCheckboxProps extends FormBaseProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function FormCheckbox({
  label,
  checked,
  onChange,
  disabled = false,
  className = "",
  id,
  name,
}: FormCheckboxProps) {
  const uniqueId = id || name || undefined;
  return (
    <label
      htmlFor={uniqueId}
      className={`flex items-center gap-2 text-[13px] font-medium text-gray-700 dark:text-slate-300 cursor-pointer pt-5 ${className}`}
    >
      <input
        id={uniqueId}
        name={name}
        type="checkbox"
        checked={Boolean(checked)}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
      />
      <span>{label}</span>
    </label>
  );
}

export function FormToggle({
  label,
  checked,
  onChange,
  disabled = false,
  className = "",
}: FormCheckboxProps) {
  return (
    <label
      className={`flex items-center gap-2.5 text-[13px] font-medium text-gray-700 dark:text-slate-300 cursor-pointer pt-5 ${className}`}
    >
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-gray-300 dark:bg-slate-700"
        } disabled:opacity-60`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
            checked ? "translate-x-4 ml-0.5" : "translate-x-0.5"
          }`}
        />
      </button>
      <span>{label}</span>
    </label>
  );
}

// ============================================================================
// 8. FormTextarea
// ============================================================================
export interface FormTextareaProps extends FormBaseProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  maxLength?: number;
}

export function FormTextarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  disabled = false,
  maxLength,
  className = "",
  id,
  name,
  required,
  error,
}: FormTextareaProps) {
  const uniqueId = id || name || undefined;
  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      <FieldLabel htmlFor={uniqueId} label={label} required={required} />
      <textarea
        id={uniqueId}
        name={name}
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        maxLength={maxLength}
        className={`${INPUT_BASE} ${borderClass(error)} resize-y`}
      />
    </div>
  );
}
