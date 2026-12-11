import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useDynamicFormTitle } from "../hooks/usePageParams";

interface OffCanvasProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
  width?: string;
  headerExtra?: ReactNode;
  badgeCount?: number;
  isViewMode?: boolean;
  canEdit?: boolean;
  onEdit?: () => void;
}

export default function OffCanvas({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = "max-w-4xl",
  width,
  headerExtra,
  badgeCount,
  isViewMode = false,
  canEdit = false,
  onEdit,
}: OffCanvasProps) {
  const displayTitle = useDynamicFormTitle(title);
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex justify-end">
      <div
        className="fixed inset-0 bg-gray-900/30 animate-fade-in"
        onClick={onClose}
      />

      <div
        className={`relative z-10 w-full ${width || widthClass} bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-line dark:border-slate-800 flex flex-col animate-slide-in-right`}
      >
        <div className="px-2 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between gap-4 bg-white dark:bg-slate-900 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold text-gray-800 dark:text-slate-100">{displayTitle}</h2>
              {typeof badgeCount === "number" && badgeCount > 0 && (
                <span className="inline-flex items-center justify-center px-2 py-0.5 text-[11px] font-bold rounded-full bg-primary/10 text-primary">
                  {badgeCount}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-secondary-sub dark:text-slate-400 mt-0.5">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {headerExtra}
            {isViewMode && canEdit && onEdit && (
              <button
                type="button"
                onClick={onEdit}
                title="Edit"
                className="p-1.5 rounded-lg text-slate-500 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <FontAwesomeIcon icon={faPenToSquare} className="text-sm" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2 bg-slate-50/40 dark:bg-slate-950/40">
          {children}
        </div>

        {footer && (
          <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
