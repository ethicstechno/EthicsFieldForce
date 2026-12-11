import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight, faCalendar } from "@fortawesome/free-solid-svg-icons";
import type { DayLogMonthEntry } from "../types/DayLog.types";

interface CalendarCardProps {
  year: number;
  month: number;
  selectedDate: string;
  entries: DayLogMonthEntry[];
  loading?: boolean;
  onChangeMonth: (year: number, month: number) => void;
  onSelectDate: (isoDate: string) => void;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sat"];

function getDotClass(status: number | null): string | null {
  switch (status) {
    case 0:
      return "bg-rose-500";
    case 1:
      return "bg-amber-400";
    case 2:
      return "bg-emerald-500";
    case 3:
      return "bg-slate-300";
    case 4:
      return "bg-sky-500";
    default:
      return null;
  }
}

export default function CalendarCard({
  year,
  month,
  selectedDate,
  entries,
  loading = false,
  onChangeMonth,
  onSelectDate,
}: CalendarCardProps) {
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const monthLabel = new Date(year, month - 1, 1)
    .toLocaleDateString(undefined, { month: "long", year: "numeric" })
    .toUpperCase();

  const entryMap = new Map<number, DayLogMonthEntry>();
  for (const e of entries) {
    entryMap.set(Number(e.day), e);
  }

  const handlePrev = () => {
    if (month === 1) onChangeMonth(year - 1, 12);
    else onChangeMonth(year, month - 1);
  };

  const handleNext = () => {
    if (month === 12) onChangeMonth(year + 1, 1);
    else onChangeMonth(year, month + 1);
  };

  const handleGoToday = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = `${y}-${String(m).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    onChangeMonth(y, m);
    onSelectDate(d);
  };

  const cells: Array<{ day: number | null }> = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push({ day: null });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d });

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrev}
            className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Previous Month"
          >
            <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
          </button>
          <span className="text-xs font-extrabold tracking-wider text-slate-800 dark:text-slate-100">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={handleNext}
            className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Next Month"
          >
            <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoToday}
          className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Today"
        >
          <FontAwesomeIcon icon={faCalendar} className="text-xs" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400 mb-3">
        {WEEKDAYS.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>

      <div className={`grid grid-cols-7 gap-y-2 gap-x-1 ${loading ? "opacity-60" : ""}`}>
        {cells.map((cell, idx) => {
          if (!cell.day) return <div key={`empty_${idx}`} className="h-10" />;
          const isoDate = `${year}-${String(month).padStart(2, "0")}-${String(cell.day).padStart(2, "0")}`;
          const info = entryMap.get(cell.day);
          const dotCls = getDotClass(info?.dayStatus ?? null);
          const isSelected = selectedDate === isoDate;

          return (
            <div key={isoDate} className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => onSelectDate(isoDate)}
                className={`w-9 h-9 rounded-full flex flex-col items-center justify-center text-xs font-semibold transition ${
                  isSelected
                    ? "bg-[#0a3880] text-white shadow-md shadow-blue-900/25"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                }`}
              >
                <span className="leading-none">{cell.day}</span>
                {dotCls && (
                  <span
                    className={`w-1 h-1 rounded-full mt-1 ${
                      isSelected ? "bg-white/90" : dotCls
                    }`}
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
