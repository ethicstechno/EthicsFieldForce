import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faDownload, faUpload, faGear, faGrip, faList } from "@fortawesome/free-solid-svg-icons";
import { useMenu } from "../../menucontext";
import type { WebMenuItem } from "../../api/services/menuService";
import { resolveMenuPath } from "../utils/menuRouteMap";

function findMenuNameByPath(items: WebMenuItem[], pathname: string, search: string): string {
  const fullTarget = `${pathname}${search}`.toLowerCase().trim();
  const pathTarget = pathname.toLowerCase().trim();
  let pathOnlyMatch = "";

  const walk = (nodes: WebMenuItem[]): string => {
    for (const item of nodes) {
      if (!item.children || item.children.length === 0) {
        const resolved = resolveMenuPath(item).toLowerCase().trim();
        if (resolved === fullTarget && item.menuText?.trim()) {
          return item.menuText.trim();
        }
        if (!pathOnlyMatch && resolved.split("?")[0] === pathTarget && item.menuText?.trim()) {
          pathOnlyMatch = item.menuText.trim();
        }
      }
      if (item.children?.length) {
        const found = walk(item.children);
        if (found) return found;
      }
    }
    return "";
  };

  return walk(items) || pathOnlyMatch;
}

export const checkIsHelpEnabled = (_formId?: number) => false;

interface PageHeaderSectionProps {
  title: string;
  subtitle?: string;
  showAdd?: boolean;
  addLabel?: string;
  onAdd?: () => void;
  showExport?: boolean;
  onExport?: () => void;
  showImport?: boolean;
  onImport?: () => void;
  showConfigure?: boolean;
  onConfigure?: () => void;
  showRefresh?: boolean;
  onRefresh?: () => void;
  loading?: boolean;
  viewMode?: "grid" | "table";
  onViewModeChange?: (mode: "grid" | "table") => void;
}

export default function PageHeaderSection({
  title,
  subtitle,
  showAdd = true,
  addLabel = "Add",
  onAdd,
  showExport = true,
  onExport,
  showImport = true,
  onImport,
  showConfigure = false,
  onConfigure,
  viewMode,
  onViewModeChange,
}: PageHeaderSectionProps) {
  const { menuItems } = useMenu();
  const location = useLocation();
  const menuFormName = useMemo(
    () => findMenuNameByPath(menuItems, location.pathname, location.search),
    [menuItems, location.pathname, location.search]
  );
  const displayTitle = menuFormName || title;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div className="min-w-0">
        <h1 className="text-lg sm:text-xl font-bold text-secondary dark:text-white tracking-tight sm:truncate">
          {displayTitle}
        </h1>
        {subtitle && (
          <p className="hidden sm:block text-xs text-secondary-sub dark:text-slate-400 mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {viewMode && onViewModeChange && (
          <div className="inline-flex items-center p-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-line dark:border-slate-700 shrink-0">
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              title="Card View"
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition ${
                viewMode === "grid"
                  ? "bg-white dark:bg-slate-700 text-primary shadow-sm"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
              }`}
            >
              <FontAwesomeIcon icon={faGrip} />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("table")}
              title="Table View"
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition ${
                viewMode === "table"
                  ? "bg-white dark:bg-slate-700 text-primary shadow-sm"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
              }`}
            >
              <FontAwesomeIcon icon={faList} />
            </button>
          </div>
        )}
        {showImport && (
          <button
            type="button"
            onClick={onImport}
            title="Import"
            aria-label="Import"
            className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3.5 sm:py-1.5 rounded-full border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-secondary-body dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition"
          >
            <FontAwesomeIcon icon={faUpload} className="text-xs sm:text-[11px]" />
            <span className="hidden sm:inline">Import</span>
          </button>
        )}

        {showExport && (
          <button
            type="button"
            onClick={onExport}
            title="Export"
            aria-label="Export"
            className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3.5 sm:py-1.5 rounded-full border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-secondary-body dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition"
          >
            <FontAwesomeIcon icon={faDownload} className="text-xs sm:text-[11px]" />
            <span className="hidden sm:inline">Export</span>
          </button>
        )}

        {showConfigure && (
          <button
            type="button"
            onClick={onConfigure}
            title="Configure"
            aria-label="Configure"
            className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3.5 sm:py-1.5 rounded-full border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-secondary-body dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition"
          >
            <FontAwesomeIcon icon={faGear} className="text-xs sm:text-[11px]" />
            <span className="hidden sm:inline">Configure</span>
          </button>
        )}

        {showAdd && onAdd && (
          <button
            type="button"
            onClick={onAdd}
            title={addLabel}
            aria-label={addLabel}
            className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-1.5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm transition"
          >
            <FontAwesomeIcon icon={faPlus} className="text-xs sm:text-[11px]" />
            <span className="hidden sm:inline">{addLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
