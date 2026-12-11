import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation, faCircleInfo, faCircleCheck } from "@fortawesome/free-solid-svg-icons";

export type AlertVariant = "warning" | "danger" | "info" | "success";

export interface AlertOptions {
  title?: string;
  message: string;
  variant?: AlertVariant;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
  onConfirm?: () => void;
}

interface AlertModalProps extends AlertOptions {
  isOpen: boolean;
  onClose: () => void;
}

export function AlertModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Alert",
  message,
  variant = "warning",
  confirmText = "OK",
  cancelText = "Cancel",
  showCancel = false,
}: AlertModalProps) {
  if (!isOpen) return null;

  const iconBg =
    variant === "danger"
      ? "bg-red-100 dark:bg-red-950 text-red-600"
      : variant === "info"
        ? "bg-sky-100 dark:bg-sky-950 text-sky-600"
        : variant === "success"
          ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-600"
          : "bg-amber-100 dark:bg-amber-950 text-amber-600";

  const btnCls =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-700"
      : variant === "info"
        ? "bg-sky-600 hover:bg-sky-700"
        : variant === "success"
          ? "bg-emerald-600 hover:bg-emerald-700"
          : "bg-[#0a3880] hover:bg-[#082d68]";

  const icon =
    variant === "info"
      ? faCircleInfo
      : variant === "success"
        ? faCircleCheck
        : faTriangleExclamation;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
            <FontAwesomeIcon icon={icon} />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 break-words">{message}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          {showCancel && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              {cancelText}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onConfirm?.();
            }}
            className={`px-4 py-2 rounded-lg text-white text-sm font-medium transition ${btnCls}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface AlertContextValue {
  showAlert: (messageOrOptions: string | AlertOptions, extra?: Omit<AlertOptions, "message">) => void;
}

const AlertContext = createContext<AlertContextValue>({
  showAlert: () => { },
});

export function AlertProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(AlertOptions & { isOpen: boolean }) | null>(null);

  const showAlert = useCallback(
    (messageOrOptions: string | AlertOptions, extra?: Omit<AlertOptions, "message">) => {
      const opts: AlertOptions =
        typeof messageOrOptions === "string"
          ? { message: messageOrOptions, ...extra }
          : messageOrOptions;
      setState({ ...opts, isOpen: true });
    },
    []
  );

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      {state && (
        <AlertModal
          isOpen={state.isOpen}
          title={state.title}
          message={state.message}
          variant={state.variant}
          confirmText={state.confirmText}
          cancelText={state.cancelText}
          showCancel={state.showCancel}
          onConfirm={state.onConfirm}
          onClose={() => setState(null)}
        />
      )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  return useContext(AlertContext);
}
