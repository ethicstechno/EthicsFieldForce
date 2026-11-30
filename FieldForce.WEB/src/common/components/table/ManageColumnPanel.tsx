import { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTableColumns,
  faArrowUp,
  faArrowDown,
  faRotateLeft,
  faFloppyDisk,
} from "@fortawesome/free-solid-svg-icons";
import type { ColumnDef } from "./DataTableTypes";
import type { ControlSettingItem } from "../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { controlSettingService } from "../../../modules/settings/usecontrolsettings/services/ControlSettingService";

interface ManageColumnPanelProps<T> {
  columns: ColumnDef<T>[];
  hiddenCols: Record<string, boolean>;
  columnOrder: string[];
  onToggleColumn: (key: string, visible: boolean) => void;
  onReorderColumns: (nextOrder: string[]) => void;
  onResetColumns: () => void;
  controlSettings?: ControlSettingItem[];
  userId?: number;
  onSaved?: () => void;
}

export default function ManageColumnPanel<T>({
  columns,
  hiddenCols,
  columnOrder,
  onToggleColumn,
  onReorderColumns,
  onResetColumns,
  controlSettings = [],
  userId = 0,
  onSaved,
}: ManageColumnPanelProps<T>) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const orderedColumns = [...columns].sort((a, b) => {
    const ia = columnOrder.indexOf(a.key);
    const ib = columnOrder.indexOf(b.key);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

  const filteredColumns = orderedColumns.filter((c) =>
    c.label.toLowerCase().includes(search.trim().toLowerCase())
  );

  const move = (key: string, dir: -1 | 1) => {
    const currentKeys = orderedColumns.map((c) => c.key);
    const idx = currentKeys.indexOf(key);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= currentKeys.length) return;
    const next = [...currentKeys];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    onReorderColumns(next);
  };

  const canPersist = controlSettings.length > 0 && userId > 0;

  const handleSaveUserPreferences = async () => {
    if (!canPersist) {
      setOpen(false);
      return;
    }
    setSaving(true);
    try {
      const payload = orderedColumns
        .map((col, idx) => {
          const setting = controlSettings.find(
            (s) => s.fieldName.toLowerCase() === col.key.toLowerCase()
          );
          if (!setting) return null;
          return {
            userMasterId: userId,
            controlSettingMasterId: setting.controlSettingMasterId,
            displayOrder: idx + 1,
            columnWidth: setting.columnWidth || 4,
            isVisible: !hiddenCols[col.key],
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (payload.length > 0) {
        await controlSettingService.saveUserOverrides(payload);
        onSaved?.();
      }
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-secondary-body dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
      >
        <FontAwesomeIcon icon={faTableColumns} className="text-[11px] text-secondary-hint" />
        <span>Columns</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-64 rounded-xl bg-white dark:bg-slate-900 border border-line dark:border-slate-700 shadow-xl p-2.5 z-40 space-y-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search columns..."
            className="w-full px-2.5 py-1 rounded-lg border border-line dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />

          <div className="max-h-56 overflow-y-auto space-y-1">
            {filteredColumns.map((c, idx) => (
              <div
                key={c.key}
                className="flex items-center justify-between gap-1.5 px-2 py-1 rounded hover:bg-slate-50 dark:hover:bg-slate-800 text-xs"
              >
                <label className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!hiddenCols[c.key]}
                    onChange={(e) => onToggleColumn(c.key, e.target.checked)}
                    className="rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <span className="truncate text-secondary-body dark:text-slate-200">
                    {c.label}
                  </span>
                </label>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(c.key, -1)}
                    className="p-1 text-[10px] text-secondary-hint hover:text-primary disabled:opacity-30"
                    title="Move up"
                  >
                    <FontAwesomeIcon icon={faArrowUp} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === filteredColumns.length - 1}
                    onClick={() => move(c.key, 1)}
                    className="p-1 text-[10px] text-secondary-hint hover:text-primary disabled:opacity-30"
                    title="Move down"
                  >
                    <FontAwesomeIcon icon={faArrowDown} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-line dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onResetColumns();
                setOpen(false);
              }}
              className="inline-flex items-center gap-1 text-[11px] text-secondary-sub hover:text-primary font-medium"
            >
              <FontAwesomeIcon icon={faRotateLeft} />
              <span>Restore</span>
            </button>
            {canPersist && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveUserPreferences()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary hover:bg-primary-hover text-white text-[11px] font-semibold disabled:opacity-60"
              >
                <FontAwesomeIcon icon={faFloppyDisk} />
                <span>{saving ? "Saving..." : "Save"}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
