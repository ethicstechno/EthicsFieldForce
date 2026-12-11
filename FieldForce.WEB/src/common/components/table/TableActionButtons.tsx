import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEye,
  faPenToSquare,
  faTrash,
  faClone,
  faPrint,
  faCheckDouble,
} from "@fortawesome/free-solid-svg-icons";

interface TableActionButtonsProps<T> {
  row: T;
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onClone?: (row: T) => void;
  onPrint?: (row: T) => void;
  onApprove?: (row: T) => void;
  extraRowActions?: (row: T) => ReactNode;
  compact?: boolean;
}

export default function TableActionButtons<T>({
  row,
  onView,
  onEdit,
  onDelete,
  onClone,
  onPrint,
  onApprove,
  extraRowActions,
  compact = false,
}: TableActionButtonsProps<T>) {
  return (
    <div
      className={
        compact
          ? "inline-flex items-center gap-0.5 px-1 py-0.5"
          : "inline-flex items-center gap-1 pl-8 pr-2 py-1 bg-gradient-to-l from-white via-white/95 to-transparent dark:from-slate-900 dark:via-slate-900/95 dark:to-transparent"
      }
      onClick={(e) => e.stopPropagation()}
    >
      {extraRowActions?.(row)}
      {onView && (
        <button
          type="button"
          onClick={() => onView(row)}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition"
          title="View"
        >
          <FontAwesomeIcon icon={faEye} className="text-xs" />
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(row)}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          title="Edit"
        >
          <FontAwesomeIcon icon={faPenToSquare} className="text-xs" />
        </button>
      )}
      {onClone && (
        <button
          type="button"
          onClick={() => onClone(row)}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/50 transition"
          title="Clone"
        >
          <FontAwesomeIcon icon={faClone} className="text-xs" />
        </button>
      )}
      {onPrint && (
        <button
          type="button"
          onClick={() => onPrint(row)}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition"
          title="Print"
        >
          <FontAwesomeIcon icon={faPrint} className="text-xs" />
        </button>
      )}
      {onApprove && (
        <button
          type="button"
          onClick={() => onApprove(row)}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition"
          title="Approve / Reject"
        >
          <FontAwesomeIcon icon={faCheckDouble} className="text-xs" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(row)}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition"
          title="Delete"
        >
          <FontAwesomeIcon icon={faTrash} className="text-xs" />
        </button>
      )}
    </div>
  );
}
