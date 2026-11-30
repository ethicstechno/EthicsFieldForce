import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

interface HelpDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  formId?: number;
  title?: string;
  pageTitle?: string;
}

export const HelpDrawer: React.FC<HelpDrawerProps> = ({ isOpen, onClose, title, pageTitle }) => {
  const resolvedTitle = title || pageTitle || "Help";
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-950/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-line dark:border-slate-800 p-5 flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-line dark:border-slate-800">
          <h3 className="text-sm font-bold text-gray-800 dark:text-slate-100">{resolvedTitle}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-800"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <div className="py-4 text-xs text-gray-600 dark:text-slate-400">
          Use the dashboard filters, export buttons, and Customize Widgets modal to configure your view.
        </div>
      </div>
    </div>
  );
};

export default HelpDrawer;
