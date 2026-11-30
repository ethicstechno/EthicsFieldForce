import { useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronUp, faChevronDown } from "@fortawesome/free-solid-svg-icons";

interface FormAccordionSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export default function FormAccordionSection({
  title,
  defaultOpen = true,
  children,
}: FormAccordionSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-line dark:border-slate-800 shadow-sm">
      <button
        type="button"
        onClick={() => setIsOpen((p) => !p)}
        className={`w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition ${
          isOpen
            ? "rounded-t-xl border-b border-line/70 dark:border-slate-800"
            : "rounded-xl"
        }`}
      >
        <span className="text-xs font-bold text-primary dark:text-sky-400 tracking-tight">
          {title}
        </span>
        <FontAwesomeIcon
          icon={isOpen ? faChevronUp : faChevronDown}
          className="text-[11px] text-secondary-hint"
        />
      </button>

      {isOpen && (
        <div className="p-3 grid grid-cols-1 md:grid-cols-12 gap-3 [&>*:not([class*='col-span'])]:md:col-span-6">
          {children}
        </div>
      )}
    </div>
  );
}
