import { useState, useEffect, useMemo, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../OffCanvas";
import { FormMultiSelect, FormDateRange, FormInput, FormSelect, FormDate } from "../Forms";
import { useDropdownOptions } from "../../hooks/useDropdownOptions";
import type { ColumnDef, FilterCriterion } from "./DataTableTypes";

export type FilterType = "dateRange" | "multiSelect" | "select" | "input" | "date";

export interface FilterConfig {
  key: string;
  label: string;
  type: FilterType;
  options?: ({ label: string; value: string; isDefault?: boolean } | string)[];
  placeholder?: string;
  lookupSource?: string;
  lookupQuery?: string | null;
  LookupQuery?: string | null;
  searchCriteria?: string | null;
  fieldName?: string;
  controlName?: string;
  defaultValue?: string | null;
  isMandatory?: boolean;
}

interface DataTableFilterProps<T = any> {
  isOpen: boolean;
  onClose: () => void;
  columns?: ColumnDef<T>[];
  filters?: FilterCriterion[];
  onApply: (filters: any) => void;
  onReset?: () => void;
  filtersConfig?: FilterConfig[];
  initialFilters?: Record<string, any>;
  extraOptionLabels?: Record<string, { label: string; value: string }[]>;
  formId?: any;
}

const parseStaticOptions = (
  cfg: FilterConfig
): { label: string; value: string; isDefault?: boolean }[] | null => {
  const lkQuery = cfg.lookupQuery || cfg.LookupQuery;
  const isJsonQuery = lkQuery && typeof lkQuery === "string" && lkQuery.trim().startsWith("[");
  if (cfg.lookupSource || (lkQuery && !isJsonQuery)) {
    return null;
  }
  if (isJsonQuery) {
    try {
      const parsed = JSON.parse(lkQuery.trim());
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .map((item: any) => ({
            label: String(item.label ?? item.value ?? ""),
            value: String(item.value ?? item.label ?? ""),
            isDefault: Boolean(item.isDefault ?? item.IsDefault ?? false),
          }))
          .filter((o) => o && o.value !== "0" && o.value !== "");
      }
    } catch {
      // ignore invalid JSON
    }
  }
  if (Array.isArray(cfg.options) && cfg.options.length > 0) {
    const valid = cfg.options
      .map((o: any) =>
        typeof o === "string"
          ? { label: o, value: o, isDefault: false }
          : {
            label: String(o.label ?? o.value ?? ""),
            value: String(o.value ?? o.label ?? ""),
            isDefault: Boolean(o.isDefault ?? o.IsDefault ?? false),
          }
      )
      .filter((o) => o && o.value !== "0" && o.value !== "");
    if (valid.length > 0) return valid;
  }
  return null;
};

export default function DataTableFilter<T>({
  isOpen,
  onClose,
  columns = [],
  filters = [],
  onApply,
  onReset,
  filtersConfig,
  initialFilters = {},
  extraOptionLabels,
}: DataTableFilterProps<T>) {
  const isConfigMode = Array.isArray(filtersConfig);

  // --- Column filter state (DataTable mode) ---
  const [colValues, setColValues] = useState<Record<string, string>>({});

  // --- Config filter state (Dashboard / Report mode) ---
  const [filterValues, setFilterValues] = useState<Record<string, any>>(initialFilters);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fetchedKeysRef = useRef<Set<string>>(new Set());

  const { resolve, fetchFieldOptions } = useDropdownOptions();

  const dynamicFields = useMemo(() => {
    if (!isConfigMode || !filtersConfig) return [];
    return filtersConfig
      .filter((cfg) => !parseStaticOptions(cfg) && (cfg.lookupSource || cfg.lookupQuery || cfg.LookupQuery))
      .map((cfg) => ({
        fieldName: cfg.fieldName || cfg.key,
        controlName: cfg.controlName || cfg.fieldName || cfg.key,
        fieldCaption: cfg.label,
        controlType: "Dropdown",
        lookupSource: cfg.lookupSource || "",
        lookupQuery: cfg.lookupQuery || cfg.LookupQuery || "",
        searchCriteria: cfg.searchCriteria || "",
      }));
  }, [isConfigMode, filtersConfig]);

  useEffect(() => {
    if (!isOpen || !isConfigMode || dynamicFields.length === 0) return;
    dynamicFields.forEach((field) => {
      const cacheKey = `${field.fieldName}|${field.lookupSource}|${field.lookupQuery || ""}`;
      if (!fetchedKeysRef.current.has(cacheKey)) {
        fetchedKeysRef.current.add(cacheKey);
        void fetchFieldOptions(field as any, filterValues);
      }
    });
  }, [isOpen, isConfigMode, dynamicFields, fetchFieldOptions, filterValues]);

  // Sync column values when opening in column mode
  useEffect(() => {
    if (!isOpen || isConfigMode) return;
    const map: Record<string, string> = {};
    filters.forEach((f) => {
      if (typeof f.value === "string") map[f.field] = f.value;
    });
    setColValues(map);
  }, [isOpen, isConfigMode, filters]);

  // Sync config values when opening in config mode
  useEffect(() => {
    if (!isOpen || !isConfigMode || !filtersConfig) return;
    const defaults: Record<string, any> = {};
    filtersConfig.forEach((cfg) => {
      let defVal = cfg.defaultValue;
      if (defVal === undefined || defVal === null || defVal === "" || defVal === "0") {
        const staticOpts = parseStaticOptions(cfg);
        const defaultOpt = staticOpts?.find((o) => o.isDefault);
        if (defaultOpt) defVal = defaultOpt.value;
      }

      if (defVal !== undefined && defVal !== null && defVal !== "") {
        defaults[cfg.key] = cfg.type === "multiSelect" ? (Array.isArray(defVal) ? defVal : [defVal]) : defVal;
      } else if (cfg.type === "multiSelect") {
        defaults[cfg.key] = [];
      } else if (cfg.type === "dateRange") {
        defaults[cfg.key] = { from: "", to: "" };
      } else {
        defaults[cfg.key] = "";
      }
    });

    const merged: Record<string, any> = { ...defaults };
    if (initialFilters) {
      Object.keys(initialFilters).forEach((k) => {
        const initV = initialFilters[k];
        if (
          initV !== undefined &&
          initV !== null &&
          initV !== "" &&
          initV !== "0" &&
          !(Array.isArray(initV) && initV.length === 0)
        ) {
          merged[k] = initV;
        }
      });
    }
    setFilterValues(merged);
    setErrors({});
  }, [isOpen, isConfigMode, filtersConfig, initialFilters]);

  // --- Column mode handlers ---
  const filterableCols = columns.filter((c) => c.filterable !== false);

  const handleColApply = () => {
    const next: FilterCriterion[] = [];
    Object.entries(colValues).forEach(([field, val]) => {
      const trimmed = val.trim();
      if (trimmed) {
        next.push({ field, operator: "contains", value: trimmed });
      }
    });
    onApply(next);
    onClose();
  };

  const handleColReset = () => {
    setColValues({});
    if (onReset) {
      onReset();
    } else {
      onApply([]);
    }
    onClose();
  };

  // --- Config mode handlers ---
  const handleConfigReset = () => {
    setErrors({});
    const clearState: Record<string, any> = {};
    (filtersConfig || []).forEach((cfg) => {
      if (cfg.type === "multiSelect") clearState[cfg.key] = [];
      else if (cfg.type === "dateRange") clearState[cfg.key] = { from: "", to: "" };
      else clearState[cfg.key] = "";
    });
    setFilterValues(clearState);
    if (onReset) {
      onReset();
    } else {
      onApply(clearState);
    }
    onClose();
  };

  const handleConfigApply = () => {
    const newErrors: Record<string, string> = {};
    (filtersConfig || []).forEach((cfg) => {
      if (!cfg.isMandatory) return;
      const val = filterValues[cfg.key];
      if (cfg.type === "multiSelect") {
        if (!Array.isArray(val) || val.length === 0) newErrors[cfg.key] = `${cfg.label} is required`;
      } else if (cfg.type === "dateRange") {
        if (!val || typeof val !== "object" || (!val.from && !val.to)) {
          newErrors[cfg.key] = `${cfg.label} is required`;
        }
      } else if (val === undefined || val === null || String(val).trim() === "") {
        newErrors[cfg.key] = `${cfg.label} is required`;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onApply(filterValues);
    onClose();
  };

  const updateFilter = (key: string, value: any) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const activeCount = useMemo(() => {
    if (!isConfigMode || !filtersConfig) {
      return Object.values(colValues).filter((v) => v.trim() !== "").length;
    }
    let count = 0;
    filtersConfig.forEach((cfg) => {
      const val = filterValues[cfg.key];
      if (cfg.type === "multiSelect" && Array.isArray(val) && val.length > 0) count++;
      else if (cfg.type === "dateRange" && val && (val.from || val.to)) count++;
      else if (val && !["multiSelect", "dateRange"].includes(cfg.type)) count++;
    });
    return count;
  }, [isConfigMode, filtersConfig, filterValues, colValues]);

  const resolveDropdownOptions = (cfg: FilterConfig) => {
    const staticOpts = parseStaticOptions(cfg);
    let dropdownOptions: { label: string; value: string }[] = [];

    if (staticOpts && staticOpts.length > 0) {
      dropdownOptions = staticOpts;
    } else {
      const fieldObj = {
        fieldName: cfg.fieldName || cfg.key,
        controlName: cfg.controlName || cfg.fieldName || cfg.key,
        lookupSource: cfg.lookupSource || "",
        lookupQuery: cfg.lookupQuery || cfg.LookupQuery || "",
      };
      const resolved = resolve(cfg.lookupSource || cfg.fieldName || cfg.key, fieldObj);
      const validResolved = Array.isArray(resolved)
        ? resolved.filter((o) => o && o.value !== "0" && o.value !== "")
        : [];
      if (validResolved.length > 0) {
        dropdownOptions = validResolved;
      } else if (Array.isArray(cfg.options) && cfg.options.length > 0) {
        dropdownOptions = cfg.options
          .map((o) => (typeof o === "string" ? { label: o, value: o } : o))
          .filter((o) => o && o.value !== "0" && o.value !== "");
      }
    }

    const extras = extraOptionLabels?.[cfg.key] || [];
    if (extras.length > 0) {
      const existingVals = new Set(dropdownOptions.map((o) => String(o.value)));
      const missingExtras = extras.filter((ex) => !existingVals.has(String(ex.value)));
      if (missingExtras.length > 0) {
        dropdownOptions = [...missingExtras, ...dropdownOptions];
      }
    }

    return { dropdownOptions };
  };

  const renderConfigFilter = (cfg: FilterConfig) => {
    const value = filterValues[cfg.key];
    const labelWithRequired = cfg.isMandatory ? `${cfg.label} *` : cfg.label;
    const fieldError = errors[cfg.key];

    let element = null;

    switch (cfg.type) {
      case "multiSelect": {
        const { dropdownOptions } = resolveDropdownOptions(cfg);
        element = (
          <FormMultiSelect
            key={cfg.key}
            label={labelWithRequired}
            placeholder={cfg.placeholder || `All ${cfg.label}`}
            options={dropdownOptions}
            value={Array.isArray(value) ? value : value ? String(value).split(",").filter(Boolean) : []}
            onChange={(val) => updateFilter(cfg.key, val ? val.split(",").filter(Boolean) : [])}
            error={fieldError}
          />
        );
        break;
      }

      case "select": {
        const { dropdownOptions } = resolveDropdownOptions(cfg);
        element = (
          <FormSelect
            key={cfg.key}
            label={labelWithRequired}
            placeholder={cfg.placeholder || `All ${cfg.label}`}
            options={dropdownOptions}
            value={value || ""}
            onChange={(val) => updateFilter(cfg.key, val)}
            showSearch={true}
            error={fieldError}
          />
        );
        break;
      }

      case "input":
        element = (
          <FormInput
            key={cfg.key}
            label={labelWithRequired}
            placeholder={cfg.placeholder || `Enter ${cfg.label}`}
            value={value || ""}
            onChange={(val) => updateFilter(cfg.key, val)}
            error={fieldError}
          />
        );
        break;

      case "date":
        element = (
          <FormDate
            key={cfg.key}
            label={labelWithRequired}
            value={value || ""}
            onChange={(val) => updateFilter(cfg.key, val)}
            error={fieldError}
          />
        );
        break;

      case "dateRange": {
        const rangeVal = value && typeof value === "object" ? value : { from: "", to: "" };
        element = (
          <FormDateRange
            key={cfg.key}
            label={labelWithRequired}
            fromDate={rangeVal.from || ""}
            toDate={rangeVal.to || ""}
            onChange={({ fromDate, toDate }) => updateFilter(cfg.key, { from: fromDate, to: toDate })}
          />
        );
        break;
      }

      default:
        return null;
    }

    return (
      <div key={cfg.key} className="w-full">
        {element}
        {fieldError && <p className="text-xs text-red-500 font-medium mt-1">{fieldError}</p>}
      </div>
    );
  };

  return (
    <OffCanvas
      isOpen={isOpen}
      onClose={onClose}
      title="Filters"
      width="max-w-sm"
      badgeCount={activeCount > 0 ? activeCount : undefined}
      footer={
        <div className="w-full flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={isConfigMode ? handleConfigReset : handleColReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line dark:border-slate-700 text-xs font-medium text-secondary-sub hover:text-red-500 transition-colors"
          >
            <FontAwesomeIcon icon={faRotateLeft} className="text-[11px]" />
            <span>{isConfigMode ? "Reset All" : "Reset"}</span>
          </button>
          <button
            type="button"
            onClick={isConfigMode ? handleConfigApply : handleColApply}
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors shadow-sm"
          >
            Apply Filters
          </button>
        </div>
      }
    >
      <div className="space-y-2">
        {isConfigMode ? (
          filtersConfig && filtersConfig.length > 0 ? (
            filtersConfig.map(renderConfigFilter)
          ) : (
            <p className="text-xs text-secondary-sub text-center py-10">No filters configured.</p>
          )
        ) : filterableCols.length === 0 ? (
          <p className="text-xs text-secondary-sub text-center py-10">No filterable columns.</p>
        ) : (
          filterableCols.map((col) => (
            <div key={col.key}>
              <label className="block text-xs font-medium text-secondary-body dark:text-slate-300 mb-1">
                {col.label}
              </label>
              <input
                type="text"
                value={colValues[col.key] ?? ""}
                onChange={(e) =>
                  setColValues((prev) => ({ ...prev, [col.key]: e.target.value }))
                }
                placeholder={`Filter by ${col.label}...`}
                className="w-full px-3 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-secondary dark:text-slate-100"
              />
            </div>
          ))
        )}
      </div>
    </OffCanvas>
  );
}
