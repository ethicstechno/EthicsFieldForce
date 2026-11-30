
import { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsisVertical, faFileExcel, faFilePdf } from "@fortawesome/free-solid-svg-icons";
import type { ReactNode } from "react";
import { FormSelect } from "../../../common/components/Forms";
import { useLanguage } from "../../../contexts/LanguageContext";

export type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral";

export interface DashboardCardProps {
    title: string;
    headerAction?: ReactNode;
    showMenu?: boolean;
    children: ReactNode;
    footer?: ReactNode;
    className?: string;
    bodyClassName?: string;
    bodyMaxHeight?: number | string;
    onExportExcel?: () => void;
    onExportPdf?: () => void;
    id?: string;
}

export function CardBadge({
    variant = "neutral",
    children,
}: {
    variant?: BadgeVariant;
    children: ReactNode;
}) {
    const styles: Record<BadgeVariant, string> = {
        success: "bg-[#E8FAF1] text-[#0F6E56]",
        warning: "bg-[#FAEEDA] text-[#854F0B]",
        danger: "bg-[#FCEBEB] text-[#A32D2D]",
        info: "bg-[#E6F1FB] text-[#185FA5]",
        neutral: "bg-gray-100   text-gray-600",
    };

    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${styles[variant]}`}
        >
            {children}
        </span>
    );
}

export function CardFooterStat({
    label,
    value,
    valueClassName = "",
}: {
    label: string;
    value: string;
    valueClassName?: string;
}) {
    return (
        <div className="flex flex-col items-center text-center">
            <span className={`text-base font-semibold leading-none ${valueClassName || "text-gray-800"}`}>
                {value}
            </span>
            <span className="text-[10px] text-gray-400 mt-1">{label}</span>
        </div>
    );
}

export function CardLegendItem({ color, label }: { color: string; label: string }) {
    return (
        <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-500">
            <span
                className="inline-block w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: color }}
            />
            {label}
        </span>
    );
}

export function CardFooterDivider() {
    return <div className="w-px self-stretch bg-gray-200" />;
}

export function CardFilterSelect({
    options,
    value,
    onChange,
    placeholder = "Select...",
}: {
    options: (string | { label: string; value: string | number })[];
    value?: string;
    onChange?: (v: string) => void;
    placeholder?: string;
}) {
    const formattedOptions = (options || []).map((o) =>
        typeof o === "string" ? { label: o, value: o } : { label: o.label, value: String(o.value) }
    );
    return (
        <div className="w-40 shrink-0">
            <FormSelect
                value={value ?? "0"}
                onChange={(val) => onChange?.(String(val))}
                options={formattedOptions}
                placeholder={placeholder}
                showSearch={formattedOptions.length > 5}
                showPlaceholderOption={true}
                className="text-[11px] [&_[tabindex]]:!py-1 [&_[tabindex]]:!px-2.5 [&_[tabindex]]:!min-h-[28px] [&_[tabindex]]:!h-7 [&_[tabindex]]:!text-[11px] [&_[tabindex]]:!font-semibold [&_[tabindex]]:!rounded-lg [&_[tabindex]]:!border-gray-200 [&>div:last-child]:!py-1 [&>div:last-child]:!px-2.5 [&>div:last-child]:!min-h-[28px] [&>div:last-child]:!h-7 [&>div:last-child]:!text-[11px] [&>div:last-child]:!font-semibold [&>div:last-child]:!rounded-lg [&>div:last-child]:!border-gray-200"
            />
        </div>
    );
}

export default function DashboardChartCard({
    title,
    headerAction,
    showMenu = true,
    children,
    footer,
    className = "",
    bodyClassName,
    bodyMaxHeight,
    onExportExcel,
    onExportPdf,
    id,
}: DashboardCardProps) {
    const { t } = useLanguage();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        }
        if (isMenuOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isMenuOpen]);

    return (
        <div
            id={id}
            className={`flex flex-col bg-white dark:bg-slate-900/90 rounded-2xl border border-gray-100 dark:border-slate-800/80 p-4 transition-colors min-w-0 max-w-full overflow-hidden ${className}`}
            style={{ boxShadow: "0 1px 4px 0 rgba(0,0,0,0.04)" }}
        >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 mb-3">
                <div className="min-w-0 flex-1">
                    <h3 className="text-[13px] font-semibold text-gray-800 dark:text-slate-100 leading-tight truncate max-sm:whitespace-normal max-sm:overflow-visible max-sm:text-clip max-sm:break-words">
                        {t(title)}
                    </h3>
                </div>

                <div className="flex items-center gap-1.5 relative min-w-0 shrink-0 ml-auto max-sm:w-full" ref={menuRef}>
                    <div className="flex-1 min-w-0 flex items-center justify-end max-sm:justify-start">
                        {headerAction}
                    </div>
                    {showMenu && (
                        <div className="relative shrink-0">
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-600 dark:hover:text-slate-200 transition-colors ${isMenuOpen ? "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-200" : ""}`}
                                aria-label="More options"
                            >
                                <FontAwesomeIcon icon={faEllipsisVertical} className="w-3 h-3" />
                            </button>
                            {isMenuOpen && (
                                <div className="absolute right-0 mt-1 w-40 rounded-xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 shadow-lg py-1 z-30 text-[11px] font-semibold">
                                    {onExportExcel && (
                                        <button
                                            onClick={() => {
                                                setIsMenuOpen(false);
                                                onExportExcel();
                                            }}
                                            className="w-full text-left px-3 py-2 text-gray-600 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/60 flex items-center gap-2"
                                        >
                                            <FontAwesomeIcon icon={faFileExcel} className="text-emerald-600 w-3.5 h-3.5" />
                                            <span>Export to Excel</span>
                                        </button>
                                    )}
                                    {onExportPdf && (
                                        <button
                                            onClick={() => {
                                                setIsMenuOpen(false);
                                                onExportPdf();
                                            }}
                                            className="w-full text-left px-3 py-2 text-gray-600 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700/60 flex items-center gap-2"
                                        >
                                            <FontAwesomeIcon icon={faFilePdf} className="text-red-600 w-3.5 h-3.5" />
                                            <span>Export to PDF</span>
                                        </button>
                                    )}
                                    {!onExportExcel && !onExportPdf && (
                                        <div className="px-3 py-2 text-gray-400 italic">No actions</div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div
                className={`flex-1 w-full min-w-0 max-w-full flex flex-col ${bodyClassName ?? "overflow-x-hidden overflow-y-auto"}`}
                style={bodyMaxHeight ? {
                    height: typeof bodyMaxHeight === 'number' ? `${bodyMaxHeight}px` : bodyMaxHeight,
                    minHeight: typeof bodyMaxHeight === 'number' ? `${bodyMaxHeight}px` : bodyMaxHeight,
                    maxHeight: typeof bodyMaxHeight === 'number' ? `${bodyMaxHeight}px` : bodyMaxHeight
                } : undefined}
            >
                {children}
            </div>

            {footer && (
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
                    {footer}
                </div>
            )}
        </div>
    );
}