import type { ColumnDef } from "../components/table/DataTable";
import type { ControlSettingItem } from "../../modules/settings/usecontrolsettings/types/ControlSetting.types";

export function renderStatusBadge(val: unknown) {
  return (
    <span
      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        val
          ? "bg-badge4-bg text-badge4-text border-badge4-border"
          : "bg-badge6-bg text-badge6-text border-badge6-border"
      }`}
    >
      {val ? "Active" : "Inactive"}
    </span>
  );
}

export function buildColumnsFromControlSettings<T extends Record<string, unknown>>(
  listSettings: ControlSettingItem[],
  defaultColumns: ColumnDef<T>[],
  data: T[] = []
): ColumnDef<T>[] {
  if (listSettings.length > 0) {
    return listSettings
      .filter((s) => s.isVisible)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((s) => ({
        key: s.fieldName,
        label: s.fieldCaption || s.fieldName,
        sortable: s.isSortable,
        width: s.columnWidth && s.columnWidth > 10 ? `${s.columnWidth}px` : undefined,
        render: s.fieldName.toLowerCase() === "isactive" ? renderStatusBadge : undefined,
      }));
  }

  if (defaultColumns.length > 0) {
    return defaultColumns;
  }

  if (data.length > 0) {
    return Object.keys(data[0])
      .filter((k) => !["success", "returnMessage", "parameterString", "dataStatus"].includes(k))
      .slice(0, 6)
      .map((key) => ({
        key,
        label: key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim(),
        render: key.toLowerCase() === "isactive" ? renderStatusBadge : undefined,
      }));
  }

  return [];
}
