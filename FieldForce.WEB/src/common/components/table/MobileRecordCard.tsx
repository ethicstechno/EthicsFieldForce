import { useState, useRef, useEffect, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsisVertical, faEye, faPenToSquare, faTrash } from "@fortawesome/free-solid-svg-icons";

export interface CardFieldItem {
  label: string;
  value: string;
}

interface MobileRecordCardProps {
  code?: string;
  title: string;
  subtitle?: string;
  statusLabel?: string;
  isActive?: boolean;
  fields: CardFieldItem[];
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  extraActions?: ReactNode;
}

export default function MobileRecordCard({
  code,
  title,
  subtitle,
  statusLabel,
  isActive = true,
  fields,
  onView,
  onEdit,
  onDelete,
  extraActions,
}: MobileRecordCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  const hasMenu = Boolean(onView || onEdit || onDelete);

  return (
    <div
      onClick={onView ?? onEdit}
      className={`rounded-2xl border bg-white dark:bg-slate-900 shadow-sm overflow-visible transition hover:shadow-md ${isActive
        ? "border-emerald-300/80 dark:border-emerald-800/70"
        : "border-line dark:border-slate-800"
        } ${onView || onEdit ? "cursor-pointer" : ""}`}
    >
      {/* Colored Header Strip */}
      <div
        className={`p-2 rounded-t-2xl border-b ${isActive
          ? "bg-emerald-50/75 dark:bg-emerald-950/30 border-emerald-200/70 dark:border-emerald-900/50"
          : "bg-slate-50/80 dark:bg-slate-800/60 border-line dark:border-slate-800"
          }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#004c9e] dark:text-sky-400 truncate">
            {code || "—"}
          </span>

          <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
            {statusLabel && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${isActive
                  ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700"
                  }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                />
                {statusLabel}
              </span>
            )}

            {extraActions}

            {hasMenu && (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="w-7 h-7 rounded-lg bg-white/90 dark:bg-slate-800 border border-line dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:text-primary flex items-center justify-center transition"
                  aria-label="Card actions"
                >
                  <FontAwesomeIcon icon={faEllipsisVertical} className="text-xs" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-1 w-32 rounded-xl bg-white dark:bg-slate-900 border border-line dark:border-slate-700 shadow-lg py-1 z-30">
                    {onView && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onView();
                        }}
                        className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
                      >
                        <FontAwesomeIcon icon={faEye} className="text-blue-600 text-[11px]" />
                        <span>View</span>
                      </button>
                    )}
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onEdit();
                        }}
                        className="w-full px-3 py-1.5 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
                      >
                        <FontAwesomeIcon icon={faPenToSquare} className="text-slate-600 dark:text-slate-300 text-[11px]" />
                        <span>Edit</span>
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onDelete();
                        }}
                        className="w-full px-3 py-1.5 text-left text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2"
                      >
                        <FontAwesomeIcon icon={faTrash} className="text-[11px]" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <h3 className="text-[13px] font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">
          {title || "—"}
        </h3>
        {subtitle && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
            {subtitle}
          </p>
        )}
      </div>

      {/* 2-Column Key-Value Body */}
      {fields.length > 0 && (
        <div className="p-2 grid grid-cols-2 gap-x-2 gap-y-2">
          {fields.map((f, idx) => (
            <div key={`${f.label}-${idx}`} className="min-w-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {f.label}
              </div>
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                {f.value || "—"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
