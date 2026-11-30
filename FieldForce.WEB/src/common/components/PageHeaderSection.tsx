import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faDownload, faUpload, faGear } from "@fortawesome/free-solid-svg-icons";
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
      <div>
        <h1 className="text-xl font-bold text-secondary dark:text-white tracking-tight">
          {displayTitle}
        </h1>
        {subtitle && (
          <p className="text-xs text-secondary-sub dark:text-slate-400 mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showImport && (
          <button
            type="button"
            onClick={onImport}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-secondary-body dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition"
          >
            <FontAwesomeIcon icon={faUpload} className="text-[11px]" />
            <span>Import</span>
          </button>
        )}

        {showExport && (
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-secondary-body dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition"
          >
            <FontAwesomeIcon icon={faDownload} className="text-[11px]" />
            <span>Export</span>
          </button>
        )}

        {showConfigure && (
          <button
            type="button"
            onClick={onConfigure}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill border border-line dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-secondary-body dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition"
          >
            <FontAwesomeIcon icon={faGear} className="text-[11px]" />
            <span>Configure</span>
          </button>
        )}

        {showAdd && onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-pill bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm transition"
          >
            <FontAwesomeIcon icon={faPlus} className="text-[11px]" />
            <span>{addLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
