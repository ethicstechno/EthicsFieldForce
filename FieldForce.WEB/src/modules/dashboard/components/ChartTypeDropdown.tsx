import { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { CHART_TYPE_OPTIONS, type ChartTypeOption } from "../utils/chartTypeOptions";

// Chart type badalvanu dropdown (dashboard widget + AI chatbot)
interface ChartTypeDropdownProps {
    activeType: string;
    onChange: (type: string) => void;
    /** Optional: bija vikalp (e.g. AI chatbot ma "Table"). Default = dashboard na badha chart type. */
    options?: ChartTypeOption[];
}

export default function ChartTypeDropdown({ activeType, onChange, options = CHART_TYPE_OPTIONS }: ChartTypeDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const cleanActive = (activeType || "").toLowerCase().replace(/[-_\s]/g, "");
    const selectedOption = options.find(opt => {
        const cleanOpt = opt.type.toLowerCase().replace(/[-_\s]/g, "");
        return cleanOpt === cleanActive
            || (opt.type === "gauge" && cleanActive === "speedometer")
            || (opt.type === "bar" && (cleanActive === "verticalbar" || cleanActive === "bar"))
            || (opt.type === "horizontalstackedbar" && (cleanActive === "stackedhorizontalbar" || cleanActive === "horizontalstackedbar"))
            || (opt.type === "halfdoughnut" && (cleanActive === "halfdonut" || cleanActive === "halfdoughnut" || cleanActive === "halfdonute" || cleanActive === "halfdoughnute"));
    }) || options[0];

    return (
        <div className="relative inline-block text-left" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="px-2.5 py-1 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700/80 flex items-center gap-2 text-[11px] font-semibold text-gray-700 dark:text-slate-200 shadow-sm transition-all duration-150 active:scale-[0.98] outline-none"
            >
                <span className="text-xs">{selectedOption.icon}</span>
                <span>{selectedOption.label}</span>
                <FontAwesomeIcon icon={faChevronDown} className={`w-2.5 h-2.5 text-gray-400 dark:text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-1 w-48 max-h-72 overflow-y-auto custom-scrollbar rounded-xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-xl py-1 z-[50] animate-in fade-in slide-in-from-top-1 duration-100">
                    {options.map((opt) => {
                        const cleanOpt = opt.type.toLowerCase().replace(/[-_\s]/g, "");
                        const isSelected = cleanOpt === cleanActive;
                        return (
                            <button
                                key={opt.type}
                                type="button"
                                onClick={() => {
                                    onChange(opt.type);
                                    setIsOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2 text-[11px] font-medium flex items-center gap-2.5 transition-colors ${isSelected
                                    ? "bg-primary/10 dark:bg-primary/20 text-primary dark:text-cyan-400 font-semibold"
                                    : "text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white"
                                    }`}
                            >
                                <span className="text-xs w-4 text-center">{opt.icon}</span>
                                <span>{opt.label}</span>
                                {isSelected && (
                                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary dark:bg-cyan-400" />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
