import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import filterIcon from "../../assets/Dashboard_Icon/filter.svg";
import importIcon from "../../assets/Dashboard_Icon/Import.svg";
import gridIcon from "../../assets/Dashboard_Icon/Grid.svg";
import listIcon from "../../assets/Dashboard_Icon/List.svg";
import { faChevronLeft, faPlus, faCog, faCircleQuestion } from "@fortawesome/free-solid-svg-icons";
import { useLanguage } from "../../contexts/LanguageContext";

interface DashboardTopSectionProps {
    title?: string;
    subtitle?: string;
    showHelp?: boolean;
    helpLabel?: string;
    onHelp?: () => void;
    showFilter?: boolean;
    showExport?: boolean;
    showImport?: boolean;
    showViewToggle?: boolean;
    viewMode?: "grid" | "list";
    showEditMode?: boolean;
    showAdd?: boolean;
    addLabel?: string;
    exportLabel?: string;
    importLabel?: string;
    onAdd?: () => void;
    onAddMouseEnter?: () => void;
    onFilter?: () => void;
    onImport?: () => void;
    onExport?: () => void;
    onSave?: () => void;
    onBack?: () => void;
    showSave?: boolean;
    showBack?: boolean;
    onViewModeChange?: (mode: "grid" | "list") => void;
    showSettings?: boolean;
    settingsLabel?: string;
    onSettings?: () => void;
    filterCount?: number;
    extraActions?: React.ReactNode;
}

export default function DashboardTopSection({
    title = "Dashboard",
    subtitle = "Welcome back, here's what's happening.",
    showHelp = false,
    helpLabel = "Help",
    onHelp,
    showFilter = false,
    showImport = true,
    showViewToggle = false,
    viewMode = "grid",
    showAdd = true,
    addLabel = "Add",
    importLabel = "Import",
    onAdd,
    onAddMouseEnter,
    onFilter,
    onImport,
    onSave,
    onBack,
    showSave = false,
    showBack = false,
    onViewModeChange,
    showSettings = false,
    settingsLabel = "Settings",
    onSettings,
    filterCount,
    extraActions,
}: DashboardTopSectionProps) {
    const { t } = useLanguage();
    return (
        <div className="flex items-center justify-between gap-3 pb-0">
            {/* Left: Title */}
            <div className="min-w-0">
                <h1 className="text-[16px] sm:text-xl font-bold text-gray-800 dark:text-slate-100 leading-tight">{t(title)}</h1>
                <p className="text-[10px] sm:text-xs text-gray-500 dark:text-slate-400 mt-0.5 truncate max-w-[160px] sm:max-w-[fit-content] xs:max-w-none">
                    {t(subtitle)}
                </p>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                {extraActions}

                {/* Help */}
                {showHelp && (
                    <button
                        id="tour-btn-help"
                        onClick={onHelp}
                        className="flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm hover:shadow-md transition-all text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-200 whitespace-nowrap group hover:border-primary/40 dark:hover:border-sky-500/40 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer"
                        title={t("Help")}
                    >
                        <FontAwesomeIcon
                            icon={faCircleQuestion}
                            className="text-gray-500 dark:text-slate-400 group-hover:text-primary dark:group-hover:text-sky-400 transition-colors w-3 h-3 sm:w-3.5 sm:h-3.5"
                        />
                        <span className="hidden sm:inline">{t(helpLabel)}</span>
                    </button>
                )}

                {/* Filter */}
                {showFilter && (
                    <button
                        onClick={onFilter}
                        className="relative flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm hover:shadow-md transition-all text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-200 whitespace-nowrap hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer"
                    >
                        <img src={filterIcon} alt="Filter" className="text-gray-600 w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-75 dark:brightness-0 dark:invert dark:opacity-85 transition-all" />
                        <span className="hidden sm:inline">{t("Filter")}</span>
                        {filterCount !== undefined && filterCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 sm:static sm:top-auto sm:right-auto inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[9.5px] font-bold text-white bg-primary dark:bg-sky-500 rounded-full leading-none shadow-md sm:shadow-none sm:ml-1 ring-2 ring-white dark:ring-slate-900 sm:ring-0">
                                {filterCount}
                            </span>
                        )}
                    </button>
                )}

                {/* Selection View Toggle (Grid/List) */}
                {showViewToggle && (
                    <div className="flex items-center p-1 bg-gray-100/80 dark:bg-slate-800/80 rounded-full border border-gray-200/50 dark:border-slate-700/60 h-8 sm:h-9">
                        <button
                            onClick={() => onViewModeChange?.("grid")}
                            className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-200 ${viewMode === "grid"
                                ? "bg-white dark:bg-slate-700 shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:shadow-none text-gray-800 dark:text-white"
                                : "text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200"
                                }`}
                        >
                            <img
                                src={gridIcon}
                                alt="Grid"
                                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-all ${viewMode === "grid" ? "opacity-100 dark:invert" : "opacity-40 hover:opacity-80 dark:invert"}`}
                            />
                        </button>
                        <button
                            onClick={() => onViewModeChange?.("list")}
                            className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-200 ${viewMode === "list"
                                ? "bg-white dark:bg-slate-700 shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:shadow-none text-gray-800 dark:text-white"
                                : "text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200"
                                }`}
                        >
                            <img
                                src={listIcon}
                                alt="List"
                                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-all ${viewMode === "list" ? "opacity-100 dark:invert" : "opacity-40 hover:opacity-80 dark:invert"}`}
                            />
                        </button>
                    </div>
                )}

                {/* Import Report */}
                {showImport && (
                    <button
                        onClick={onImport}
                        className="flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm hover:shadow-md transition-all text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-200 whitespace-nowrap hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer"
                    >
                        <img src={importIcon} alt="Import" className="text-gray-600 dark:brightness-0 dark:invert w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span className="hidden sm:inline">{importLabel}</span>
                    </button>
                )}

                {/* Settings */}
                {showSettings && (
                    <button
                        onClick={onSettings}
                        className="flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm hover:shadow-md transition-all text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-200 whitespace-nowrap hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer"
                        title={settingsLabel}
                    >
                        <FontAwesomeIcon icon={faCog} className="text-gray-600 dark:text-slate-300 w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span className="hidden sm:inline ml-0.5">{settingsLabel}</span>
                    </button>
                )}

                {/* Add Card */}
                {showAdd && (
                    <button
                        onClick={onAdd}
                        onMouseEnter={onAddMouseEnter}
                        className="flex items-center justify-center sm:justify-start gap-1.5 w-8 h-8 sm:w-auto sm:px-4 sm:py-1.5 bg-primary hover:bg-primary-hover dark:bg-sky-600 dark:hover:bg-sky-500 text-white rounded-full transition-colors text-xs sm:text-sm font-medium shadow-sm whitespace-nowrap cursor-pointer"
                    >
                        <FontAwesomeIcon icon={faPlus} className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span className="hidden sm:inline font-semibold">{addLabel}</span>
                    </button>
                )}
                {showBack && (
                    <button
                        onClick={onBack}
                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-sm hover:shadow-md transition-all text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-200 whitespace-nowrap group hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer"
                    >
                        <FontAwesomeIcon icon={faChevronLeft} className="w-2.5 h-2.5 text-gray-400 dark:text-slate-400 group-hover:text-gray-600 dark:group-hover:text-slate-200 group-hover:-translate-x-0.5 transition-all" />
                        <span className="hidden sm:inline">Back</span>
                    </button>
                )}
                {showSave && (
                    <button
                        onClick={onSave}
                        className="px-6 py-2 text-[13px] font-medium text-white bg-primary hover:bg-primary-hover dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                        Save
                    </button>
                )}
            </div>
        </div>
    );
}
