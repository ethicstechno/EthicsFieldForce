import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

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
}: OffCanvasProps) {
  void width;
  void headerExtra;
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex justify-end">
      <div
        className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div
        className={`relative z-10 w-full ${widthClass} bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-line dark:border-slate-800 flex flex-col animate-slide-in-right`}
      >
        <div className="px-2 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between gap-4 bg-white dark:bg-slate-900 shrink-0">
          <div>
            <h2 className="text-[15px] font-semibold text-gray-800 dark:text-slate-100">{title}</h2>
            {subtitle && (
              <p className="text-xs text-secondary-sub dark:text-slate-400 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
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
