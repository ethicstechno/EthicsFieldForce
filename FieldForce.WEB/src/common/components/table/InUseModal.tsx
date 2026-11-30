import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation, faXmark } from "@fortawesome/free-solid-svg-icons";

interface InUseModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
  itemName?: string;
}

export default function InUseModal({
  isOpen,
  onClose,
  message,
  itemName = "this record",
}: InUseModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-600">
            <FontAwesomeIcon icon={faTriangleExclamation} />
            <h3 className="text-sm font-bold text-secondary dark:text-white">Record In Use</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-secondary-hint hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <p className="text-xs text-secondary-sub dark:text-slate-400">
          {message || `Cannot delete ${itemName} because it is referenced by other transactions.`}
        </p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
