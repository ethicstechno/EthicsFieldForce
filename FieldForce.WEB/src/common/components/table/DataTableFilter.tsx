import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faFilter, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import type { ColumnDef, FilterCriterion } from "./DataTableTypes";

interface DataTableFilterProps<T> {
  isOpen: boolean;
  onClose: () => void;
  columns?: ColumnDef<T>[];
  filters?: FilterCriterion[];
  onApply: (filters: any) => void;
  onReset?: () => void;
  filtersConfig?: any[];
  initialFilters?: Record<string, any>;
  formId?: any;
}

export default function DataTableFilter<T>({
  isOpen,
  onClose,
  columns = [],
  filters = [],
  onApply,
  onReset,
  filtersConfig,
  initialFilters,
}: DataTableFilterProps<T>) {
  void onReset;
  void filtersConfig;
  void initialFilters;
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    const map: Record<string, string> = {};
    filters.forEach((f) => {
      if (typeof f.value === "string") map[f.field] = f.value;
    });
    setValues(map);
  }, [isOpen, filters]);

  if (!isOpen) return null;

  const filterableCols = columns.filter((c) => c.filterable !== false);

  const handleApply = () => {
    const next: FilterCriterion[] = [];
    Object.entries(values).forEach(([field, val]) => {
      const trimmed = val.trim();
      if (trimmed) {
        next.push({ field, operator: "contains", value: trimmed });
      }
    });
    onApply(next);
    onClose();
  };

  const handleReset = () => {
    setValues({});
    onApply([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-line dark:border-slate-800 flex flex-col">
        <div className="px-4 py-3.5 border-b border-line dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faFilter} className="text-primary text-xs" />
            <h3 className="text-sm font-bold text-secondary dark:text-white">Filters</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-secondary-hint hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filterableCols.length === 0 ? (
            <p className="text-xs text-secondary-sub text-center py-8">No filterable columns.</p>
          ) : (
            filterableCols.map((col) => (
              <div key={col.key}>
                <label className="block text-xs font-medium text-secondary-body dark:text-slate-300 mb-1">
                  {col.label}
                </label>
                <input
                  type="text"
                  value={values[col.key] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [col.key]: e.target.value }))
                  }
                  placeholder={`Filter by ${col.label}...`}
                  className="w-full px-3 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-secondary dark:text-slate-100"
                />
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-3 border-t border-line dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line dark:border-slate-700 text-xs font-medium text-secondary-sub hover:text-red-500"
          >
            <FontAwesomeIcon icon={faRotateLeft} className="text-[11px]" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
