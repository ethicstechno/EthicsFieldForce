import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faSort,
  faSortUp,
  faSortDown,
} from "@fortawesome/free-solid-svg-icons";
import ExcelFilterPopover from "./ExcelFilterPopover";
import TableActionButtons from "./TableActionButtons";
import type { ColumnDef } from "./DataTableTypes";

interface DataTableTableProps<T extends Record<string, unknown>> {
  columns: ColumnDef<T>[];
  data: T[];
  allDataForFilter: T[];
  loading: boolean;
  currentPage: number;
  rowsPerPage: number;
  emptyMessage: string;
  sortKey: string | null;
  sortDir: "asc" | "desc";
  onSort: (key: string, dir?: "asc" | "desc") => void;
  excelFilters: Record<string, string[]>;
  onExcelFilterChange: (columnKey: string, selected: string[]) => void;
  selectable: boolean;
  selectedKeys: Set<string>;
  getRowKey: (row: T, index: number) => string;
  onToggleRow: (key: string) => void;
  onToggleAll: (checked: boolean) => void;
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onClone?: (row: T) => void;
  onPrint?: (row: T) => void;
  onApprove?: (row: T) => void;
  extraRowActions?: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
}

function getCellValue(row: Record<string, unknown>, key: string): unknown {
  if (row[key] !== undefined) return row[key];
  const lower = key.toLowerCase();
  const matchedKey = Object.keys(row).find((k) => k.toLowerCase() === lower);
  return matchedKey ? row[matchedKey] : undefined;
}

export default function DataTableTable<T extends Record<string, unknown>>({
  columns,
  data,
  allDataForFilter,
  loading,
  currentPage,
  rowsPerPage,
  emptyMessage,
  sortKey,
  sortDir,
  onSort,
  excelFilters,
  onExcelFilterChange,
  selectable,
  selectedKeys,
  getRowKey,
  onToggleRow,
  onToggleAll,
  onView,
  onEdit,
  onDelete,
  onClone,
  onPrint,
  onApprove,
  extraRowActions,
  onRowClick,
}: DataTableTableProps<T>) {
  const hasActions = Boolean(onView || onEdit || onDelete || onClone || onPrint || onApprove || extraRowActions);
  const allChecked =
    data.length > 0 && data.every((row, idx) => selectedKeys.has(getRowKey(row, idx)));
  const colSpan = columns.length + 1 + (selectable ? 1 : 0) + (hasActions ? 1 : 0);

  return (
    <div className="overflow-auto max-h-[calc(100vh-275px)]">
      <table className="w-full text-left text-[13px] border-separate border-spacing-0">
        <thead className="sticky top-0 z-20 bg-slate-50 dark:bg-slate-800 text-secondary-sub dark:text-slate-300 text-xs">
          <tr>
            {selectable && (
              <th className="px-3 py-3 w-10 border-b border-line dark:border-slate-800 bg-slate-50 dark:bg-slate-800">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={(e) => onToggleAll(e.target.checked)}
                  className="rounded border-slate-300 text-primary focus:ring-primary"
                />
              </th>
            )}
            <th className="p-2 font-semibold w-16 whitespace-nowrap border-b border-line dark:border-slate-800 bg-slate-50 dark:bg-slate-800">Sr No</th>
            {columns.map((col) => {
              const isSortable = col.sortable !== false;
              const isFilterable = col.filterable !== false;
              const colValues = allDataForFilter.map((r) => String(r[col.key] ?? ""));
              return (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={() => isSortable && onSort(col.key)}
                  className={`group/th p-2 font-semibold whitespace-nowrap select-none border-b border-line dark:border-slate-800 bg-slate-50 dark:bg-slate-800 ${isSortable ? "cursor-pointer hover:text-primary" : ""
                    } ${col.frozen ? "sticky left-0 z-30" : ""} ${col.align === "right"
                      ? "text-right"
                      : col.align === "center"
                        ? "text-center"
                        : ""
                    }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span>{col.label}</span>
                    {isSortable && (
                      <FontAwesomeIcon
                        icon={
                          sortKey === col.key
                            ? sortDir === "asc"
                              ? faSortUp
                              : faSortDown
                            : faSort
                        }
                        className="text-[10px] text-secondary-hint"
                      />
                    )}
                    {isFilterable && (
                      <ExcelFilterPopover
                        columnKey={col.key}
                        columnLabel={col.label}
                        values={colValues}
                        selectedValues={excelFilters[col.key] ?? []}
                        onApply={onExcelFilterChange}
                        onSort={isSortable ? (k, d) => onSort(k, d) : undefined}
                      />
                    )}
                  </span>
                </th>
              );
            })}
            {hasActions && (
              <th className="md:hidden sticky right-0 z-30 p-2 font-semibold whitespace-nowrap select-none border-b border-l border-line/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-center w-1">
                Action
              </th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-line/80 dark:divide-slate-800">
          {loading ? (
            <tr>
              <td colSpan={colSpan} className="px-4 py-12 text-center text-secondary-sub text-xs">
                <FontAwesomeIcon icon={faSpinner} spin className="mr-2 text-primary" />
                Loading records...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="px-4 py-12 text-center text-secondary-sub text-xs">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => {
              const rKey = getRowKey(row, idx);
              const isSelected = selectedKeys.has(rKey);
              return (
                <tr
                  key={rKey}
                  onClick={() => onRowClick?.(row)}
                  className={`group relative transition-colors ${onRowClick ? "cursor-pointer" : ""
                    } ${isSelected
                      ? "bg-primary/5 dark:bg-primary/10"
                      : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    }`}
                >
                  {selectable && (
                    <td className="p-2 border-b border-line/80 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleRow(rKey)}
                        className="rounded border-slate-300 text-primary focus:ring-primary"
                      />
                    </td>
                  )}
                  <td className="p-2 text-secondary-sub text-xs border-b border-line/80 dark:border-slate-800">
                    {(currentPage - 1) * rowsPerPage + idx + 1}
                  </td>
                  {columns.map((col, colIdx) => {
                    const isLastCol = colIdx === columns.length - 1;
                    return (
                      <td
                        key={col.key}
                        className={`p-2 text-secondary-body dark:text-slate-300 border-b border-line/80 dark:border-slate-800 ${isLastCol && hasActions ? "relative" : ""
                          } ${col.frozen ? "sticky left-0 bg-white dark:bg-slate-900 z-10" : ""
                          } ${col.align === "right"
                            ? "text-right"
                            : col.align === "center"
                              ? "text-center"
                              : ""
                          }`}
                      >
                        {(() => {
                          const cellVal = getCellValue(row, col.key);
                          return col.render ? col.render(cellVal, row, idx) : String(cellVal ?? "—");
                        })()}
                        {isLastCol && hasActions && (
                          <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-150 z-20">
                            <TableActionButtons
                              row={row}
                              onView={onView}
                              onEdit={onEdit}
                              onDelete={onDelete}
                              onClone={onClone}
                              onPrint={onPrint}
                              onApprove={onApprove}
                              extraRowActions={extraRowActions}
                            />
                          </div>
                        )}
                      </td>
                    );
                  })}
                  {hasActions && (
                    <td
                      className="md:hidden sticky right-0 z-10 p-1.5 border-b border-l border-line/80 dark:border-slate-800 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 text-center whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <TableActionButtons
                        row={row}
                        onView={onView}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onClone={onClone}
                        onPrint={onPrint}
                        onApprove={onApprove}
                        extraRowActions={extraRowActions}
                        compact
                      />
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
