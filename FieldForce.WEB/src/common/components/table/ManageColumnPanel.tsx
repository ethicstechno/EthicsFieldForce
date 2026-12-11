import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faGripVertical,
  faMagnifyingGlass,
  faRotateLeft,
  faSpinner,
  faTableColumns,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import OffCanvas from "../OffCanvas";
import type { ColumnDef } from "./DataTableTypes";
import type { ControlSettingItem } from "../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { controlSettingService } from "../../../modules/settings/usecontrolsettings/services/ControlSettingService";
import { invalidateControlSettingsCache } from "../../../modules/settings/usecontrolsettings/hooks/useControlSettings";

interface ManageColumnPanelProps<T> {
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
  controlSettings?: ControlSettingItem[];
  userId?: number;
  onSaved?: () => void;
}

interface DraftColItem {
  key: string;
  label: string;
  width: number;
  visible: boolean;
}

function parseColWidth(rawWidth: string | number | undefined, settingWidth?: number): number {
  if (rawWidth !== undefined && rawWidth !== null) {
    const num = Number(String(rawWidth).replace(/[^0-9.]/g, ""));
    if (Number.isFinite(num) && num > 10) return Math.round(num);
  }
  if (settingWidth && settingWidth > 10) return Math.round(settingWidth);
  return 150;
}

export default function ManageColumnPanel<T>({
  columns,
  hiddenCols,
  columnOrder,
  columnWidths = {},
  onToggleColumn,
  onReorderColumns,
  onApplyColumns,
  onResetColumns,
  controlSettings = [],
  userId = 0,
  onSaved,
}: ManageColumnPanelProps<T>) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const [draftCols, setDraftCols] = useState<DraftColItem[]>([]);
  const [editingWidthKey, setEditingWidthKey] = useState<string | null>(null);
  const [widthInputVal, setWidthInputVal] = useState<string>("");
  const [draggedKey, setDraggedKey] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  // Sync draft state only when drawer transitions from closed -> open
  useEffect(() => {
    if (!open) return;
    setSearch("");
    setEditingWidthKey(null);

    const listSettingCols = controlSettings.filter(
      (s) => !["section", "tab", "button"].includes((s.controlType || "").toLowerCase())
    );

    const combinedCols: { key: string; label: string; width?: string | number; defaultVisible: boolean }[] = [];
    const seenLower = new Set<string>();

    for (const c of columns) {
      seenLower.add(c.key.toLowerCase());
      combinedCols.push({
        key: c.key,
        label: c.label,
        width: c.width,
        defaultVisible: !hiddenCols[c.key],
      });
    }

    for (const s of listSettingCols) {
      if (!s.fieldName || seenLower.has(s.fieldName.toLowerCase())) continue;
      seenLower.add(s.fieldName.toLowerCase());
      combinedCols.push({
        key: s.fieldName,
        label: s.fieldCaption || s.fieldName,
        width: s.columnWidth,
        defaultVisible: Boolean(s.isVisible) && !hiddenCols[s.fieldName],
      });
    }

    const ordered = [...combinedCols].sort((a, b) => {
      const ia = columnOrder.indexOf(a.key);
      const ib = columnOrder.indexOf(b.key);
      if (ia !== -1 || ib !== -1) {
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      }
      const sa = listSettingCols.find((s) => s.fieldName.toLowerCase() === a.key.toLowerCase());
      const sb = listSettingCols.find((s) => s.fieldName.toLowerCase() === b.key.toLowerCase());
      if (sa && sb) return sa.displayOrder - sb.displayOrder;
      return 0;
    });

    setDraftCols(
      ordered.map((c) => {
        const setting = controlSettings.find(
          (s) => s.fieldName.toLowerCase() === c.key.toLowerCase()
        );
        const w =
          columnWidths[c.key] ??
          parseColWidth(c.width, setting?.columnWidth);
        return {
          key: c.key,
          label: c.label,
          width: w,
          visible: c.defaultVisible,
        };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const filteredCols = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return draftCols;
    return draftCols.filter((c) => c.label.toLowerCase().includes(q));
  }, [draftCols, search]);

  const allVisibleChecked =
    draftCols.length > 0 && draftCols.every((c) => c.visible);

  const formId = controlSettings[0]?.formId ?? 0;
  const canPersist = controlSettings.length > 0 && userId > 0;

  const handleToggleAll = () => {
    const next = !allVisibleChecked;
    setDraftCols((prev) => prev.map((c) => ({ ...c, visible: next })));
  };

  const handleToggleRow = (key: string) => {
    setDraftCols((prev) =>
      prev.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c))
    );
  };

  const commitInlineWidth = (key: string) => {
    const parsed = Number(widthInputVal);
    if (Number.isFinite(parsed) && parsed >= 40 && parsed <= 1000) {
      setDraftCols((prev) =>
        prev.map((c) => (c.key === key ? { ...c, width: Math.round(parsed) } : c))
      );
    }
    setEditingWidthKey(null);
  };

  const handleDropOn = (targetKey: string) => {
    if (!draggedKey || draggedKey === targetKey) {
      setDraggedKey(null);
      setDragOverKey(null);
      return;
    }
    setDraftCols((prev) => {
      const next = [...prev];
      const fromIdx = next.findIndex((c) => c.key === draggedKey);
      const toIdx = next.findIndex((c) => c.key === targetKey);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDraggedKey(null);
    setDragOverKey(null);
  };

  const handleApplyNow = async () => {
    const nextOrder = draftCols.map((c) => c.key);
    const nextHidden: Record<string, boolean> = {};
    const nextWidths: Record<string, number> = {};
    for (const c of draftCols) {
      if (!c.visible) nextHidden[c.key] = true;
      nextWidths[c.key] = c.width;
    }

    if (onApplyColumns) {
      onApplyColumns(nextOrder, nextHidden, nextWidths);
    } else {
      onReorderColumns(nextOrder);
      for (const c of draftCols) {
        onToggleColumn(c.key, c.visible);
      }
    }

    if (canPersist) {
      setSaving(true);
      try {
        const payload = draftCols
          .map((col, idx) => {
            const setting = controlSettings.find(
              (s) => s.fieldName.toLowerCase() === col.key.toLowerCase()
            );
            if (!setting || setting.controlSettingMasterId <= 0) return null;
            return {
              userMasterId: userId,
              controlSettingMasterId: setting.controlSettingMasterId,
              displayOrder: idx + 1,
              columnWidth: col.width,
              isVisible: col.visible,
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        if (payload.length > 0) {
          await controlSettingService.saveUserOverrides(payload);
          if (formId > 0) invalidateControlSettingsCache(formId);
          onSaved?.();
        }
      } finally {
        setSaving(false);
      }
    }

    setOpen(false);
  };

  const handleRestoreDefault = async () => {
    onResetColumns();
    if (canPersist && formId > 0) {
      setRestoring(true);
      try {
        await controlSettingService.deleteUserOverride(0, userId, formId);
        invalidateControlSettingsCache(formId);
        onSaved?.();
      } finally {
        setRestoring(false);
      }
    }
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Columns"
        aria-label="Columns"
        className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-secondary-body dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
      >
        <FontAwesomeIcon icon={faTableColumns} className="text-xs sm:text-[11px] text-secondary-hint" />
        <span className="hidden sm:inline">Columns</span>
      </button>

      <OffCanvas
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Manage Column"
        subtitle="Drag to reorder, click width to resize, or toggle visibility."
        widthClass="max-w-sm"
        footer={
          <div className="w-full flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void handleRestoreDefault()}
              disabled={saving || restoring}
              className="px-4 py-2 rounded-full border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-secondary-body dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 inline-flex items-center gap-1.5 disabled:opacity-60 transition"
            >
              <FontAwesomeIcon
                icon={restoring ? faSpinner : faRotateLeft}
                spin={restoring}
                className="text-[11px]"
              />
              <span>{restoring ? "Restoring..." : "Restore Default"}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleApplyNow()}
              disabled={saving || restoring}
              className="px-5 py-2 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs disabled:opacity-60 transition"
            >
              {saving && <FontAwesomeIcon icon={faSpinner} spin className="text-[11px]" />}
              <span>{saving ? "Applying..." : "Apply Now"}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-2">
          {/* Search Column Input */}
          <div className="relative">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search column..."
              className="w-full pl-9 pr-8 py-2 rounded-full border border-line dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-xs text-secondary dark:text-white placeholder:text-secondary-hint focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <FontAwesomeIcon icon={faXmark} className="text-xs" />
              </button>
            )}
          </div>

          {/* Column Table Header */}
          <div className="rounded-xl border border-line dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
            <div className="grid grid-cols-[1fr_64px_88px] items-center px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-line dark:border-slate-800 text-[11px] font-semibold text-secondary-sub dark:text-slate-300">
              <div className="pl-5 truncate">Field Name ({draftCols.length})</div>
              <div className="text-center">Width</div>
              <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                <span>Visible</span>
                <button
                  type="button"
                  onClick={handleToggleAll}
                  aria-label="Toggle all columns"
                  className={`w-4 h-4 rounded-full border flex items-center justify-center transition ${allVisibleChecked
                      ? "bg-primary border-primary text-white"
                      : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                    }`}
                >
                  {allVisibleChecked && <FontAwesomeIcon icon={faCheck} className="text-[9px]" />}
                </button>
              </div>
            </div>

            {/* Draggable Column Rows */}
            <div className="divide-y divide-line/60 dark:divide-slate-800 max-h-[calc(100vh-250px)] overflow-y-auto">
              {filteredCols.length === 0 ? (
                <div className="py-8 text-center text-xs text-secondary-hint">
                  No matching columns found.
                </div>
              ) : (
                filteredCols.map((col) => {
                  const isDragged = draggedKey === col.key;
                  const isDragOver = dragOverKey === col.key && draggedKey !== col.key;

                  return (
                    <div
                      key={col.key}
                      draggable={!search.trim()}
                      onDragStart={() => setDraggedKey(col.key)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverKey !== col.key) setDragOverKey(col.key);
                      }}
                      onDragLeave={() => {
                        if (dragOverKey === col.key) setDragOverKey(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDropOn(col.key);
                      }}
                      onDragEnd={() => {
                        setDraggedKey(null);
                        setDragOverKey(null);
                      }}
                      className={`grid grid-cols-[1fr_64px_88px] items-center px-3 py-2.5 text-xs transition ${isDragged
                          ? "opacity-50 bg-primary/5"
                          : isDragOver
                            ? "bg-primary/10 border-t-2 border-t-primary"
                            : "hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                        }`}
                    >
                      {/* Drag Handle + Field Name */}
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <span
                          className={`text-slate-300 dark:text-slate-600 shrink-0 ${search.trim() ? "opacity-40 cursor-not-allowed" : "cursor-grab active:cursor-grabbing hover:text-slate-500"
                            }`}
                          title={search.trim() ? "Clear search to reorder" : "Drag to reorder"}
                        >
                          <FontAwesomeIcon icon={faGripVertical} className="text-xs" />
                        </span>
                        <span className="font-medium text-secondary dark:text-slate-200 truncate">
                          {col.label}
                        </span>
                      </div>

                      {/* Inline Clickable Width */}
                      <div className="flex justify-center">
                        {editingWidthKey === col.key ? (
                          <input
                            type="number"
                            min={40}
                            max={1000}
                            autoFocus
                            value={widthInputVal}
                            onChange={(e) => setWidthInputVal(e.target.value)}
                            onBlur={() => commitInlineWidth(col.key)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                commitInlineWidth(col.key);
                              } else if (e.key === "Escape") {
                                setEditingWidthKey(null);
                              }
                            }}
                            className="w-14 px-1.5 py-0.5 text-center rounded-md border border-primary bg-white dark:bg-slate-800 text-xs font-medium text-secondary dark:text-white focus:outline-none"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingWidthKey(col.key);
                              setWidthInputVal(String(col.width));
                            }}
                            title="Click to edit width"
                            className="px-2 py-0.5 rounded-md text-xs font-medium text-secondary-sub dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-primary transition"
                          >
                            {col.width}
                          </button>
                        )}
                      </div>

                      {/* Round Visible Checkbox */}
                      <div className="flex justify-end pr-0.5">
                        <button
                          type="button"
                          onClick={() => handleToggleRow(col.key)}
                          aria-label={`Toggle ${col.label}`}
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition ${col.visible
                              ? "bg-primary border-primary text-white shadow-2xs"
                              : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-primary/60"
                            }`}
                        >
                          {col.visible && <FontAwesomeIcon icon={faCheck} className="text-[10px]" />}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </OffCanvas>
    </>
  );
}
