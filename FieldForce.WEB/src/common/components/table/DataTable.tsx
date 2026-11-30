import { useMemo, useState } from "react";
import DataTableTopBar from "./DataTableTopBar";
import DataTableTable from "./DataTableTable";
import DataTableBottomBar from "./DataTableBottomBar";
import DataTableFilter from "./DataTableFilter";
import type {
  ColumnDef,
  DataTableColumn,
  DataTableProps,
  DateRangeValue,
  FilterCriterion,
  RenderMode,
} from "./DataTableTypes";

export type { ColumnDef, DataTableColumn, DataTableProps, DateRangeValue, FilterCriterion, RenderMode };

export default function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading = false,
  totalItems,
  currentPage = 1,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  searchValue = "",
  onSearch,
  onView,
  onEdit,
  onDelete,
  onClone,
  onPrint,
  onApprove,
  onRowClick,
  emptyMessage = "No records found.",
  showToolbarActions = true,
  serverSide = false,
  onSort,
  dateRange: controlledDateRange,
  onDateRangeChange,
  dateFields = [],
  filters: controlledFilters,
  onFilterChange,
  selectable = false,
  rowKeyField,
  bulkActions = [],
  renderMode: controlledRenderMode,
  onRenderModeChange,
  renderGridItem,
  controlSettings,
  userId,
  onControlSettingsSaved,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>({});
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [internalDateRange, setInternalDateRange] = useState<DateRangeValue | null>(null);
  const [internalFilters, setInternalFilters] = useState<FilterCriterion[]>([]);
  const [excelFilters, setExcelFilters] = useState<Record<string, string[]>>({});
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [internalRenderMode, setInternalRenderMode] = useState<RenderMode>("table");

  const activeDateRange = controlledDateRange !== undefined ? controlledDateRange : internalDateRange;
  const activeFilters = controlledFilters !== undefined ? controlledFilters : internalFilters;
  const activeRenderMode = controlledRenderMode ?? internalRenderMode;

  const orderedVisibleColumns = useMemo(() => {
    const ordered = [...columns].sort((a, b) => {
      const ia = columnOrder.indexOf(a.key);
      const ib = columnOrder.indexOf(b.key);
      if (ia === -1 && ib === -1) return 0;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return ordered.filter((c) => !hiddenCols[c.key]);
  }, [columns, columnOrder, hiddenCols]);

  const inferredDateFields = useMemo(() => {
    if (dateFields.length > 0) return dateFields;
    return columns
      .filter((c) => c.dataType?.toLowerCase().includes("date") || c.key.toLowerCase().includes("date"))
      .map((c) => ({ key: c.key, label: c.label }));
  }, [dateFields, columns]);

  const filteredData = useMemo(() => {
    if (serverSide) return data;
    let rows = data;

    if (activeFilters.length > 0) {
      rows = rows.filter((row) =>
        activeFilters.every((f) => {
          const val = String(row[f.field] ?? "").toLowerCase();
          if (typeof f.value === "string") {
            return val.includes(f.value.toLowerCase());
          }
          return true;
        })
      );
    }

    const activeExcelKeys = Object.entries(excelFilters).filter(([, vals]) => vals.length > 0);
    if (activeExcelKeys.length > 0) {
      rows = rows.filter((row) =>
        activeExcelKeys.every(([colKey, allowed]) => {
          const cellVal = String(row[colKey] ?? "") || "(Blank)";
          return allowed.includes(cellVal);
        })
      );
    }

    if (activeDateRange?.startDate || activeDateRange?.endDate) {
      const targetKey = activeDateRange.dateField || inferredDateFields[0]?.key;
      if (targetKey) {
        rows = rows.filter((row) => {
          const raw = String(row[targetKey] ?? "");
          if (!raw) return false;
          const iso = raw.slice(0, 10);
          if (activeDateRange.startDate && iso < activeDateRange.startDate) return false;
          if (activeDateRange.endDate && iso > activeDateRange.endDate) return false;
          return true;
        });
      }
    }

    return rows;
  }, [serverSide, data, activeFilters, excelFilters, activeDateRange, inferredDateFields]);

  const sortedData = useMemo(() => {
    if (serverSide || !sortKey) return filteredData;
    return [...filteredData].sort((a, b) => {
      const av = String(a[sortKey] ?? "").toLowerCase();
      const bv = String(b[sortKey] ?? "").toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [serverSide, filteredData, sortKey, sortDir]);

  const handleSort = (key: string, explicitDir?: "asc" | "desc") => {
    const nextDir: "asc" | "desc" =
      explicitDir ?? (sortKey === key ? (sortDir === "asc" ? "desc" : "asc") : "asc");
    setSortKey(key);
    setSortDir(nextDir);
    if (serverSide) onSort?.(key, nextDir);
  };

  const getRowKey = (row: T, index: number) => {
    if (rowKeyField && row[rowKeyField] !== undefined) return String(row[rowKeyField]);
    if (row.id !== undefined) return String(row.id);
    return String(index);
  };

  const selectedRows = useMemo(
    () => sortedData.filter((r, idx) => selectedKeys.has(getRowKey(r, idx))),
    [sortedData, selectedKeys]
  );

  const handleToggleRow = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleToggleAll = (checked: boolean) => {
    if (!checked) {
      setSelectedKeys(new Set());
      return;
    }
    setSelectedKeys(new Set(sortedData.map((r, idx) => getRowKey(r, idx))));
  };

  const effectiveTotalItems = serverSide
    ? totalItems ?? data.length
    : activeFilters.length > 0 ||
      Object.values(excelFilters).some((v) => v.length > 0) ||
      Boolean(activeDateRange?.startDate || activeDateRange?.endDate)
    ? sortedData.length
    : totalItems ?? sortedData.length;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-sm overflow-hidden">
      <DataTableTopBar
        searchValue={searchValue}
        onSearch={onSearch}
        showToolbarActions={showToolbarActions}
        dateRange={activeDateRange}
        onDateRangeChange={(range) => {
          setInternalDateRange(range);
          onDateRangeChange?.(range);
        }}
        dateFields={inferredDateFields}
        filters={activeFilters}
        onOpenFilters={() => setFilterDrawerOpen(true)}
        columns={columns}
        hiddenCols={hiddenCols}
        columnOrder={columnOrder}
        onToggleColumn={(key, visible) =>
          setHiddenCols((prev) => ({ ...prev, [key]: !visible }))
        }
        onReorderColumns={setColumnOrder}
        onResetColumns={() => {
          setHiddenCols({});
          setColumnOrder([]);
        }}
        selectedRows={selectedRows}
        bulkActions={bulkActions}
        onClearSelection={() => setSelectedKeys(new Set())}
        hasGridMode={Boolean(renderGridItem)}
        renderMode={activeRenderMode}
        onRenderModeChange={(m) => {
          setInternalRenderMode(m);
          onRenderModeChange?.(m);
        }}
        controlSettings={controlSettings}
        userId={userId}
        onControlSettingsSaved={onControlSettingsSaved}
      />

      {activeRenderMode === "grid" && renderGridItem ? (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[calc(100vh-275px)] overflow-y-auto">
          {sortedData.map((row, idx) => renderGridItem(row, idx))}
        </div>
      ) : (
        <DataTableTable
          columns={orderedVisibleColumns}
          data={sortedData}
          allDataForFilter={data}
          loading={loading}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          emptyMessage={emptyMessage}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={handleSort}
          excelFilters={excelFilters}
          onExcelFilterChange={(colKey, selected) =>
            setExcelFilters((prev) => ({ ...prev, [colKey]: selected }))
          }
          selectable={selectable}
          selectedKeys={selectedKeys}
          getRowKey={getRowKey}
          onToggleRow={handleToggleRow}
          onToggleAll={handleToggleAll}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onClone={onClone}
          onPrint={onPrint}
          onApprove={onApprove}
          onRowClick={onRowClick}
        />
      )}

      <DataTableBottomBar
        totalItems={effectiveTotalItems}
        currentPage={currentPage}
        rowsPerPage={rowsPerPage}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />

      <DataTableFilter
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        columns={columns}
        filters={activeFilters}
        onApply={(next) => {
          setInternalFilters(next);
          onFilterChange?.(next);
        }}
      />
    </div>
  );
}
