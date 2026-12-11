import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheckCircle, faCircleExclamation, faXmark } from "@fortawesome/free-solid-svg-icons";

export interface ToastMessage {
  id: number;
  message: string;
  type: "success" | "danger";
}

interface ToastContainerProps {
  toasts?: ToastMessage[];
  onDismiss?: (id: number) => void;
  message?: string;
  variant?: "success" | "danger" | "info" | "warning";
  onClose?: () => void;
}

export function ToastContainer({ toasts = [], onDismiss, message, variant, onClose }: ToastContainerProps) {
  const effectiveToasts: ToastMessage[] =
    toasts.length > 0
      ? toasts
      : message
      ? [{ id: 1, message, type: variant === "danger" ? "danger" : "success" }]
      : [];

  if (effectiveToasts.length === 0) return null;

  const content = (
    <div className="fixed bottom-5 right-5 z-[10050] flex flex-col gap-2 max-w-sm pointer-events-auto">
      {effectiveToasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
            t.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200"
              : "bg-red-50 border-red-200 text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200"
          }`}
        >
          <FontAwesomeIcon
            icon={t.type === "success" ? faCheckCircle : faCircleExclamation}
          />
          <span className="flex-1">{t.message}</span>
          <button
            type="button"
            onClick={() => (onDismiss ? onDismiss(t.id) : onClose?.())}
            className="opacity-60 hover:opacity-100"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
      ))}
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(content, document.body);
  }

  return content;
}

export default ToastContainer;
