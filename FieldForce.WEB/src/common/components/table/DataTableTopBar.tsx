import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faFilter,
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
  columnWidths?: Record<string, number>;
  onToggleColumn: (key: string, visible: boolean) => void;
  onReorderColumns: (nextOrder: string[]) => void;
  onApplyColumns?: (
    nextOrder: string[],
    nextHidden: Record<string, boolean>,
    nextWidths: Record<string, number>
  ) => void;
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
  columnWidths,
  onToggleColumn,
  onReorderColumns,
  onApplyColumns,
  onResetColumns,
  selectedRows,
  bulkActions = [],
  onClearSelection,
  hasGridMode: _hasGridMode,
  renderMode: _renderMode,
  onRenderModeChange: _onRenderModeChange,
  controlSettings,
  userId,
  onControlSettingsSaved,
}: DataTableTopBarProps<T>) {
  if (!onSearch && !showToolbarActions && selectedRows.length === 0) return null;

  const isGrid = _renderMode === "grid" && _hasGridMode;

  return (
    <div className={isGrid ? "py-0.5 space-y-2.5" : "p-2 border-b border-line dark:border-slate-800 space-y-2.5"}>
      <div className="flex items-center justify-between gap-2">
        {onSearch ? (
          <div className="relative flex-1 min-w-0">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-hint text-xs"
            />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search..."
              className={`w-full pl-9 pr-3 py-1.5 rounded-full border border-line dark:border-slate-700 ${
                isGrid ? "bg-white dark:bg-slate-900" : "bg-surface-hover dark:bg-slate-800"
              } text-xs text-secondary-input dark:text-slate-100 placeholder:text-secondary-ph auth-input`}
            />
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {showToolbarActions && (
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <DateRangePicker
              value={dateRange}
              onChange={onDateRangeChange}
              dateFields={dateFields}
            />

            <button
              type="button"
              onClick={onOpenFilters}
              title="Filters"
              aria-label="Filters"
              className={`relative inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full border text-xs font-medium transition ${filters.length > 0
                ? "border-primary bg-primary/10 text-primary"
                : "border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-secondary-body dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
            >
              <FontAwesomeIcon icon={faFilter} className="text-xs sm:text-[11px]" />
              <span className="hidden sm:inline">Filters</span>
              {filters.length > 0 && (
                <span className="absolute -top-1 -right-1 sm:static px-1.5 py-0.2 rounded-full bg-primary text-white text-[10px] font-bold">
                  {filters.length}
                </span>
              )}
            </button>

            <ManageColumnPanel
              columns={columns}
              hiddenCols={hiddenCols}
              columnOrder={columnOrder}
              columnWidths={columnWidths}
              onToggleColumn={onToggleColumn}
              onReorderColumns={onReorderColumns}
              onApplyColumns={onApplyColumns}
              onResetColumns={onResetColumns}
              controlSettings={controlSettings}
              userId={userId}
              onSaved={onControlSettingsSaved}
            />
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
