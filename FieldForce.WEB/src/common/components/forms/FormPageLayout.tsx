import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faPenToSquare, faSave, faSpinner } from "@fortawesome/free-solid-svg-icons";

interface FormPageLayoutProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  formId: string;
  isViewMode?: boolean;
  canEdit?: boolean;
  onEdit?: () => void;
  loading?: boolean;
  saving?: boolean;
  children: ReactNode;
}

export default function FormPageLayout({
  isOpen,
  title,
  onClose,
  formId,
  isViewMode = false,
  canEdit = false,
  onEdit,
  loading = false,
  saving = false,
  children,
}: FormPageLayoutProps) {
  if (!isOpen) return null;

  return (
    <div className="space-y-2">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 p-2 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            title="Back to list"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-xs" />
          </button>
          <h1 className="text-base font-bold text-slate-900 dark:text-white">{title}</h1>
        </div>

        <div className="flex items-center gap-2">
          {isViewMode && canEdit && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition"
              title="Edit"
            >
              <FontAwesomeIcon icon={faPenToSquare} />
              <span>Edit</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            {isViewMode ? "Back" : "Cancel"}
          </button>
          {!isViewMode && (
            <button
              type="submit"
              form={formId}
              disabled={saving || loading}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 transition"
            >
              <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
              <span>{saving ? "Saving..." : "Save"}</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 p-0 shadow-sm">
        {loading ? (
          <div className="py-10 text-center text-xs text-secondary-sub">
            <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
            Loading...
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
