import { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarDays, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { DateRangeValue } from "./DataTableTypes";

interface DateRangePickerProps {
  value: DateRangeValue | null;
  onChange: (value: DateRangeValue | null) => void;
  dateFields?: { key: string; label: string }[];
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function DateRangePicker({
  value,
  onChange,
  dateFields = [],
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [startDate, setStartDate] = useState(value?.startDate ?? "");
  const [endDate, setEndDate] = useState(value?.endDate ?? "");
  const [dateField, setDateField] = useState(value?.dateField ?? dateFields[0]?.key ?? "");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStartDate(value?.startDate ?? "");
    setEndDate(value?.endDate ?? "");
    if (value?.dateField) setDateField(value.dateField);
    else if (!dateField && dateFields[0]?.key) setDateField(dateFields[0].key);
  }, [value, dateFields, dateField]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const applyPreset = (days: number | "month" | "lastMonth") => {
    const now = new Date();
    let start = new Date(now);
    let end = new Date(now);

    if (days === "month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (days === "lastMonth") {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end = new Date(now.getFullYear(), now.getMonth(), 0);
    } else if (days === 1) {
      start.setDate(now.getDate() - 1);
      end.setDate(now.getDate() - 1);
    } else if (days > 0) {
      start.setDate(now.getDate() - days);
    }

    const nextStart = toIsoDate(start);
    const nextEnd = toIsoDate(end);
    setStartDate(nextStart);
    setEndDate(nextEnd);
    onChange({ startDate: nextStart, endDate: nextEnd, dateField });
    setOpen(false);
  };

  const handleApply = () => {
    if (!startDate && !endDate) {
      onChange(null);
    } else {
      onChange({ startDate, endDate, dateField });
    }
    setOpen(false);
  };

  const handleClear = () => {
    setStartDate("");
    setEndDate("");
    onChange(null);
    setOpen(false);
  };

  const hasValue = Boolean(value?.startDate || value?.endDate);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        title="Date Range"
        aria-label="Date Range"
        className={`inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full border text-xs font-medium transition ${hasValue
            ? "border-primary bg-primary/10 text-primary"
            : "border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-secondary-body dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
          }`}
      >
        <FontAwesomeIcon icon={faCalendarDays} className="text-xs sm:text-[11px]" />
        <span className="hidden sm:inline">
          {hasValue
            ? `${value?.startDate || "..."} - ${value?.endDate || "..."}`
            : "Date Range"}
        </span>
        {hasValue && (
          <FontAwesomeIcon
            icon={faXmark}
            className="text-[10px] ml-0.5 hover:text-red-500"
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
          />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-72 rounded-xl bg-white dark:bg-slate-900 border border-line dark:border-slate-700 shadow-xl p-3 z-40 space-y-2">
          {dateFields.length > 1 && (
            <div>
              <label className="block text-[11px] font-semibold text-secondary-sub mb-1">
                Date Field
              </label>
              <select
                value={dateField}
                onChange={(e) => setDateField(e.target.value)}
                className="w-full rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs"
              >
                {dateFields.map((df) => (
                  <option key={df.key} value={df.key}>
                    {df.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => applyPreset(0)} className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary text-[11px] font-medium">Today</button>
            <button type="button" onClick={() => applyPreset(1)} className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary text-[11px] font-medium">Yesterday</button>
            <button type="button" onClick={() => applyPreset(7)} className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary text-[11px] font-medium">Last 7 Days</button>
            <button type="button" onClick={() => applyPreset(30)} className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary text-[11px] font-medium">Last 30 Days</button>
            <button type="button" onClick={() => applyPreset("month")} className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary text-[11px] font-medium">This Month</button>
            <button type="button" onClick={() => applyPreset("lastMonth")} className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-primary/10 hover:text-primary text-[11px] font-medium">Last Month</button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-secondary-sub mb-1">From</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-secondary-sub mb-1">To</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-line dark:border-slate-800">
            <button
              type="button"
              onClick={handleClear}
              className="text-xs text-secondary-sub hover:text-red-500 font-medium"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-3 py-1 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
