import type { ReactNode } from "react";
import type { ControlSettingItem } from "../../../modules/settings/usecontrolsettings/types/ControlSetting.types";

export interface ColumnDef<T> {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  frozen?: boolean;
  width?: number | string;
  align?: "left" | "center" | "right";
  dataType?: string;
  render?: (value: unknown, row: T, index: number) => ReactNode;
}

export interface DateRangeValue {
  startDate: string;
  endDate: string;
  dateField?: string;
}

export interface FilterCriterion {
  field: string;
  operator: "contains" | "equals" | "in" | "gte" | "lte";
  value: string | string[];
}

export interface BulkAction<T> {
  key: string;
  label: string;
  variant?: "primary" | "danger" | "default";
  onClick: (selectedRows: T[]) => void;
}

export type RenderMode = "table" | "grid";

export type DataTableColumn<T = Record<string, unknown>> = ColumnDef<T>;

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  className?: string;
  idField?: string;
  showSearch?: boolean;
  showFilter?: boolean;
  showColumns?: boolean;
  maxHeight?: string;
  searchPlaceholder?: string;
  loading?: boolean;
  totalItems?: number;
  currentPage?: number;
  rowsPerPage?: number;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (size: number) => void;
  searchValue?: string;
  onSearch?: (value: string) => void;
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onClone?: (row: T) => void;
  onPrint?: (row: T) => void;
  onApprove?: (row: T) => void;
  extraRowActions?: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  showToolbarActions?: boolean;
  serverSide?: boolean;
  onSort?: (key: string, direction: "asc" | "desc") => void;
  dateRange?: DateRangeValue;
  onDateRangeChange?: (range: DateRangeValue | null) => void;
  dateFields?: { key: string; label: string }[];
  filters?: FilterCriterion[];
  onFilterChange?: (filters: FilterCriterion[]) => void;
  selectable?: boolean;
  rowKeyField?: string;
  bulkActions?: BulkAction<T>[];
  renderMode?: RenderMode;
  onRenderModeChange?: (mode: RenderMode) => void;
  renderGridItem?: (row: T, index: number) => ReactNode;
  infiniteScroll?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  controlSettings?: ControlSettingItem[];
  userId?: number;
  onControlSettingsSaved?: () => void;
}
