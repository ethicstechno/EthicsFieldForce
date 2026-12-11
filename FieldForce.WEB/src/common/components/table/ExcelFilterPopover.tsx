import { useMemo, useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter, faArrowUpAZ, faArrowDownZA } from "@fortawesome/free-solid-svg-icons";

interface ExcelFilterPopoverProps {
  columnKey: string;
  columnLabel: string;
  values: string[];
  selectedValues: string[];
  onApply: (columnKey: string, selected: string[]) => void;
  onSort?: (columnKey: string, direction: "asc" | "desc") => void;
}

export default function ExcelFilterPopover({
  columnKey,
  columnLabel,
  values,
  selectedValues,
  onApply,
  onSort,
}: ExcelFilterPopoverProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<string[]>(selectedValues);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setDraft(selectedValues);
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const popoverWidth = 224;
        const left = Math.min(rect.left, Math.max(8, window.innerWidth - popoverWidth - 12));
        setPos({ top: rect.bottom + 4, left });
      }
    }
  }, [open, selectedValues]);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        ref.current &&
        !ref.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const handleResize = () => setOpen(false);
    document.addEventListener("mousedown", handleClick);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  const distinctValues = useMemo(() => {
    const uniq = Array.from(new Set(values.map((v) => v || "(Blank)")));
    const q = search.trim().toLowerCase();
    return q ? uniq.filter((v) => v.toLowerCase().includes(q)) : uniq;
  }, [values, search]);

  const isFiltered = selectedValues.length > 0;

  const toggleVal = (val: string) => {
    setDraft((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  return (
    <div ref={ref} className="relative inline-flex" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        title={`Filter ${columnLabel}`}
        className={`p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 transition ${
          isFiltered ? "text-primary opacity-100" : "text-secondary-hint opacity-0 group-hover/th:opacity-100"
        }`}
      >
        <FontAwesomeIcon icon={faFilter} className="text-[10px]" />
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            style={{ top: pos.top, left: pos.left }}
            onClick={(e) => e.stopPropagation()}
            className="fixed w-56 rounded-xl bg-white dark:bg-slate-900 border border-line dark:border-slate-700 shadow-xl p-2.5 z-[9990] text-left font-normal animate-scale-in"
          >
          {onSort && (
            <div className="flex items-center gap-1 pb-2 mb-2 border-b border-line dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onSort(columnKey, "asc");
                  setOpen(false);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] text-secondary-body dark:text-slate-300"
              >
                <FontAwesomeIcon icon={faArrowUpAZ} />
                <span>A-Z</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSort(columnKey, "desc");
                  setOpen(false);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] text-secondary-body dark:text-slate-300"
              >
                <FontAwesomeIcon icon={faArrowDownZA} />
                <span>Z-A</span>
              </button>
            </div>
          )}

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search values..."
            className="w-full px-2.5 py-1 mb-2 rounded-lg border border-line dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />

          <div className="max-h-40 overflow-y-auto space-y-1">
            {distinctValues.length === 0 ? (
              <div className="text-[11px] text-secondary-hint py-2 text-center">No values</div>
            ) : (
              distinctValues.map((val) => (
                <label
                  key={val}
                  className="flex items-center gap-2 px-1.5 py-1 rounded hover:bg-slate-50 dark:hover:bg-slate-800 text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={draft.includes(val)}
                    onChange={() => toggleVal(val)}
                    className="rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <span className="truncate text-secondary-body dark:text-slate-200">{val}</span>
                </label>
              ))
            )}
          </div>

          <div className="flex items-center justify-between pt-2 mt-2 border-t border-line dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setDraft([]);
                onApply(columnKey, []);
                setOpen(false);
              }}
              className="text-[11px] text-secondary-sub hover:text-red-500 font-medium"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                onApply(columnKey, draft);
                setOpen(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-primary hover:bg-primary-hover text-white text-[11px] font-semibold"
            >
              Apply
            </button>
          </div>
          </div>,
          document.body
        )}
    </div>
  );
}
