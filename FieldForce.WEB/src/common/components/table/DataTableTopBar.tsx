import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faFilter,
  faTableList,
  faGrip,
} from "@fortawesome/free-solid-svg-icons";
import DateRangePicker from "./DateRangePicker";
import ManageColumnPanel from "./ManageColumnPanel";
import type {
  BulkAction,
  ColumnDef,
  DateRangeValue,
  FilterCriterion,
  RenderMode,
} from "./DataTableTypes";
import type { ControlSettingItem } from "../../../modules/settings/usecontrolsettings/types/ControlSetting.types";

interface DataTableTopBarProps<T> {
  searchValue: string;
  onSearch?: (value: string) => void;
  showToolbarActions: boolean;
  dateRange: DateRangeValue | null;
  onDateRangeChange: (range: DateRangeValue | null) => void;
  dateFields: { key: string; label: string }[];
  filters: FilterCriterion[];
  onOpenFilters: () => void;
  columns: ColumnDef<T>[];
  hiddenCols: Record<string, boolean>;
  columnOrder: string[];
  onToggleColumn: (key: string, visible: boolean) => void;
  onReorderColumns: (nextOrder: string[]) => void;
  onResetColumns: () => void;
  selectedRows: T[];
  bulkActions?: BulkAction<T>[];
  onClearSelection: () => void;
  hasGridMode: boolean;
  renderMode: RenderMode;
  onRenderModeChange?: (mode: RenderMode) => void;
  controlSettings?: ControlSettingItem[];
  userId?: number;
  onControlSettingsSaved?: () => void;
}

export default function DataTableTopBar<T>({
  searchValue,
  onSearch,
  showToolbarActions,
  dateRange,
  onDateRangeChange,
  dateFields,
  filters,
  onOpenFilters,
  columns,
  hiddenCols,
  columnOrder,
  onToggleColumn,
  onReorderColumns,
  onResetColumns,
  selectedRows,
  bulkActions = [],
  onClearSelection,
  hasGridMode,
  renderMode,
  onRenderModeChange,
  controlSettings,
  userId,
  onControlSettingsSaved,
}: DataTableTopBarProps<T>) {
  if (!onSearch && !showToolbarActions && selectedRows.length === 0) return null;

  return (
    <div className="p-2 border-b border-line dark:border-slate-800 space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        {onSearch ? (
          <div className="relative flex-1">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-hint text-xs"
            />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-1.5 rounded-pill border border-line dark:border-slate-700 bg-surface-hover dark:bg-slate-800 text-xs text-secondary-input dark:text-slate-100 placeholder:text-secondary-ph auth-input"
            />
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {showToolbarActions && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <DateRangePicker
              value={dateRange}
              onChange={onDateRangeChange}
              dateFields={dateFields}
            />

            <button
              type="button"
              onClick={onOpenFilters}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill border text-xs font-medium transition ${filters.length > 0
                ? "border-primary bg-primary/10 text-primary"
                : "border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-secondary-body dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
            >
              <FontAwesomeIcon icon={faFilter} className="text-[11px]" />
              <span>Filters</span>
              {filters.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-primary text-white text-[10px] font-bold">
                  {filters.length}
                </span>
              )}
            </button>

            <ManageColumnPanel
              columns={columns}
              hiddenCols={hiddenCols}
              columnOrder={columnOrder}
              onToggleColumn={onToggleColumn}
              onReorderColumns={onReorderColumns}
              onResetColumns={onResetColumns}
              controlSettings={controlSettings}
              userId={userId}
              onSaved={onControlSettingsSaved}
            />

            {hasGridMode && onRenderModeChange && (
              <div className="inline-flex rounded-pill border border-line dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => onRenderModeChange("table")}
                  className={`px-2.5 py-1 rounded-pill text-xs transition ${renderMode === "table"
                    ? "bg-primary text-white"
                    : "text-secondary-sub hover:text-primary"
                    }`}
                  title="Table View"
                >
                  <FontAwesomeIcon icon={faTableList} />
                </button>
                <button
                  type="button"
                  onClick={() => onRenderModeChange("grid")}
                  className={`px-2.5 py-1 rounded-pill text-xs transition ${renderMode === "grid"
                    ? "bg-primary text-white"
                    : "text-secondary-sub hover:text-primary"
                    }`}
                  title="Grid View"
                >
                  <FontAwesomeIcon icon={faGrip} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-primary/5 border border-primary/20 text-xs">
          <span className="font-semibold text-primary">
            {selectedRows.length} item(s) selected
          </span>
          <div className="flex items-center gap-2">
            {bulkActions.map((action) => (
              <button
                key={action.key}
                type="button"
                onClick={() => action.onClick(selectedRows)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${action.variant === "danger"
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : action.variant === "primary"
                    ? "bg-primary hover:bg-primary-hover text-white"
                    : "bg-white dark:bg-slate-800 border border-line dark:border-slate-700 text-secondary-body"
                  }`}
              >
                {action.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onClearSelection}
              className="text-secondary-sub hover:text-secondary underline text-xs"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
