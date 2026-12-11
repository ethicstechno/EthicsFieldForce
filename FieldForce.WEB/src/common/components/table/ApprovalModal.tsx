import { useState } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark, faSpinner } from "@fortawesome/free-solid-svg-icons";

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  itemName?: string;
  onConfirm: (action: "APPROVE" | "REJECT", remarks: string) => Promise<void> | void;
  loading?: boolean;
}

export default function ApprovalModal({
  isOpen,
  onClose,
  title = "Approval Action",
  itemName = "record",
  onConfirm,
  loading = false,
}: ApprovalModalProps) {
  const [remarks, setRemarks] = useState("");

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 shadow-2xl p-2 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-secondary dark:text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-secondary-hint hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <p className="text-xs text-secondary-sub dark:text-slate-400">
          Choose an action for <span className="font-semibold text-secondary dark:text-white">{itemName}</span>:
        </p>

        <div>
          <label className="block text-xs font-medium text-secondary-body dark:text-slate-300 mb-1">
            Remarks
          </label>
          <textarea
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Enter approval/rejection remarks..."
            className="w-full rounded-xl border border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void onConfirm("REJECT", remarks)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-60"
          >
            <FontAwesomeIcon icon={faXmark} />
            <span>Reject</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void onConfirm("APPROVE", remarks)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-60"
          >
            <FontAwesomeIcon icon={loading ? faSpinner : faCheck} spin={loading} />
            <span>Approve</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
