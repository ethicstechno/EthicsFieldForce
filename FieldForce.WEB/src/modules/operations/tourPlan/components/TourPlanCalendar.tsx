import { useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight, faPlus, faCalendarDay } from "@fortawesome/free-solid-svg-icons";
import type { TourPlanItem } from "../types/TourPlan.types";

interface TourPlanCalendarProps {
  currentMonth: Date;
  onMonthChange: (nextMonth: Date) => void;
  events: TourPlanItem[];
  loading?: boolean;
  onSelectDate: (yyyyMmDd: string) => void;
  onSelectEvent: (item: TourPlanItem) => void;
}

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function normalizePlanDateToISO(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  // ISO YYYY-MM-DD or YYYY/MM/DD or YYYY-MM-DDTHH:mm:ss
  const isoMatch = /^(\d{4})[/-](\d{2})[/-](\d{2})/.exec(s);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  // DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(s);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, "0")}-${dmyMatch[1].padStart(2, "0")}`;
  }
  // Fallback for formats like "27 Nov 2026" or "Nov 27, 2026"
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
  }
  return "";
}

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function TourPlanCalendar({
  currentMonth,
  onMonthChange,
  events,
  loading = false,
  onSelectDate,
  onSelectEvent,
}: TourPlanCalendarProps) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const todayIso = toIsoDate(new Date());

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const actualEvents = useMemo(
    () =>
      events.filter(
        (ev) =>
          Number(ev.tourPlanId ?? 0) > 0 ||
          Number(ev.accountMasterId ?? 0) > 0 ||
          Number(ev.cityId ?? 0) > 0 ||
          Boolean(String(ev.purpose ?? "").trim())
      ),
    [events]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, TourPlanItem[]>();
    for (const ev of actualEvents) {
      const iso = normalizePlanDateToISO(ev.planDate);
      if (!iso) continue;
      const list = map.get(iso) || [];
      list.push(ev);
      map.set(iso, list);
    }
    return map;
  }, [actualEvents]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const cells: Array<{ date: Date; iso: string; inCurrentMonth: boolean }> = [];
    for (let i = 0; i < totalCells; i++) {
      const d = new Date(year, month, 1 - startOffset + i);
      cells.push({
        date: d,
        iso: toIsoDate(d),
        inCurrentMonth: d.getMonth() === month,
      });
    }
    return cells;
  }, [year, month]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Calendar Header */}
      <div className="px-4 py-3 border-b border-line dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onMonthChange(new Date(year, month - 1, 1))}
            className="h-8 w-8 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs flex items-center justify-center"
            title="Previous Month"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(new Date())}
            className="px-3 h-8 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FontAwesomeIcon icon={faCalendarDay} className="text-primary" />
            Today
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(new Date(year, month + 1, 1))}
            className="h-8 w-8 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs flex items-center justify-center"
            title="Next Month"
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
          <h2 className="text-sm font-bold text-gray-800 dark:text-slate-100 ml-2">{monthLabel}</h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-secondary-sub">
          {loading && <span className="text-primary font-medium">Loading plans...</span>}
          <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-semibold">
            {actualEvents.length} {actualEvents.length === 1 ? "Plan" : "Plans"}
          </span>
          <span className="hidden sm:inline text-[11px] text-gray-400">
            Click any date to add a tour plan
          </span>
        </div>
      </div>

      {/* Week Day Headers */}
      <div className="grid grid-cols-7 border-b border-line dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
        {WEEK_DAYS.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-slate-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Month Grid */}
      <div className="grid grid-cols-7 divide-x divide-y divide-line dark:divide-slate-800">
        {calendarCells.map(({ date, iso, inCurrentMonth }) => {
          const dayEvents = eventsByDate.get(iso) || [];
          const isToday = iso === todayIso;
          return (
            <div
              key={iso}
              onClick={() => onSelectDate(iso)}
              className={`group min-h-[108px] p-1.5 cursor-pointer transition-colors ${
                inCurrentMonth
                  ? "bg-white dark:bg-slate-900 hover:bg-primary/[0.03] dark:hover:bg-slate-800/50"
                  : "bg-slate-50/70 dark:bg-slate-950/40 text-gray-400 dark:text-slate-600 hover:bg-slate-100/70"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold ${
                    isToday
                      ? "bg-primary text-white shadow-sm"
                      : inCurrentMonth
                      ? "text-gray-700 dark:text-slate-200"
                      : "text-gray-400 dark:text-slate-600"
                  }`}
                >
                  {date.getDate()}
                </span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-primary font-semibold inline-flex items-center gap-0.5">
                  <FontAwesomeIcon icon={faPlus} className="text-[9px]" /> Add
                </span>
              </div>

              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((ev, idx) => {
                  const label =
                    String(ev.accountName || "").trim() ||
                    String(ev.cityStateCountry || "").trim() ||
                    String(ev.purpose || "").trim() ||
                    "Tour Plan";
                  const sub = String(ev.purpose || ev.cityStateCountry || "").trim();
                  return (
                    <button
                      key={ev.tourPlanId || `${iso}-${idx}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(ev);
                      }}
                      title={`${label}${sub && sub !== label ? ` - ${sub}` : ""}`}
                      className="w-full text-left px-1.5 py-1 rounded bg-primary/10 hover:bg-primary/20 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 border-l-2 border-primary text-[11px] leading-tight transition truncate block"
                    >
                      <span className="font-semibold text-primary dark:text-sky-300 truncate block">
                        {label}
                      </span>
                      {sub && sub !== label && (
                        <span className="text-[10px] text-gray-500 dark:text-slate-400 truncate block">
                          {sub}
                        </span>
                      )}
                    </button>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-[10px] font-semibold text-primary px-1">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
