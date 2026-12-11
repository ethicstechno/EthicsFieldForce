import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faArrowUp,
  faChevronDown,
  faChevronRight,
  faFolder,
  faGripVertical,
  faPenToSquare,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import type { ControlSettingItem } from "../../usecontrolsettings/types/ControlSetting.types";
import { ToggleSwitch, getControlTypeBadgeClass } from "./ControlSettingHelpers";

interface ControlSettingSectionCardProps {
  sectionName: string;
  sectionRows: ControlSettingItem[];
  isCollapsed: boolean;
  originalCaptions: Record<string, string>;
  onToggleCollapse: () => void;
  onMoveRow: (row: ControlSettingItem, dir: -1 | 1) => void;
  onUpdateRow: (row: ControlSettingItem, patch: Partial<ControlSettingItem>) => void;
  onEditUdf: (row: ControlSettingItem) => void;
  onDeleteUdf: (row: ControlSettingItem) => void;
}

export default function ControlSettingSectionCard({
  sectionName,
  sectionRows,
  isCollapsed,
  originalCaptions,
  onToggleCollapse,
  onMoveRow,
  onUpdateRow,
  onEditUdf,
  onDeleteUdf,
}: ControlSettingSectionCardProps) {
  return (
    <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
      <div className="px-4 py-2.5 bg-emerald-50/70 dark:bg-emerald-950/30 border-b border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <FontAwesomeIcon icon={faGripVertical} className="text-slate-400 text-xs" />
          <FontAwesomeIcon icon={faFolder} className="text-emerald-600 text-sm" />
          <span className="text-xs font-bold text-secondary dark:text-white">{sectionName}</span>
          <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold uppercase">
            SECTION
          </span>
          <span className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            {sectionRows.length} fields
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="p-1 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-slate-500"
        >
          <FontAwesomeIcon icon={isCollapsed ? faChevronRight : faChevronDown} className="text-xs" />
        </button>
      </div>

      {!isCollapsed && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-800/70 text-[11px] font-semibold uppercase tracking-wider text-secondary-sub border-b border-line dark:border-slate-800">
              <tr>
                <th className="px-3 py-2.5 w-16">#</th>
                <th className="px-3 py-2.5">ORIGINAL CAPTION</th>
                <th className="px-3 py-2.5">USER CAPTION</th>
                <th className="px-3 py-2.5">CONTROL TYPE</th>
                <th className="px-3 py-2.5 text-center">ACTIVE</th>
                <th className="px-3 py-2.5">DATA TYPE</th>
                <th className="px-3 py-2.5 text-center">WIDTH</th>
                <th className="px-3 py-2.5 text-center">EDITABLE</th>
                <th className="px-3 py-2.5 text-center">VISIBLE</th>
                <th className="px-3 py-2.5 text-center">SORTABLE</th>
                <th className="px-3 py-2.5 text-center">FILTERABLE</th>
                <th className="px-3 py-2.5 text-center">MANDATORY</th>
                <th className="px-3 py-2.5 text-center">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-slate-800">
              {sectionRows.map((row, idx) => {
                const key = String(row.controlSettingClientId || row.controlSettingMasterId || row.fieldName);
                const origCaption = originalCaptions[key] || row.fieldName;
                const widthVal = Number(row.columnWidth || 120);

                return (
                  <tr key={key} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-3 py-2 text-secondary-sub whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onMoveRow(row, -1)}
                          className="text-slate-400 hover:text-primary"
                          title="Move up"
                        >
                          <FontAwesomeIcon icon={faArrowUp} className="text-[10px]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveRow(row, 1)}
                          className="text-slate-400 hover:text-primary"
                          title="Move down"
                        >
                          <FontAwesomeIcon icon={faArrowDown} className="text-[10px]" />
                        </button>
                        <span className="font-semibold text-secondary dark:text-slate-200">{idx + 1}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 font-medium text-secondary-body dark:text-slate-300">
                      <div>{origCaption}</div>
                      {row.isUserDefinedField && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                          UDF
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.fieldCaption}
                        onChange={(e) => onUpdateRow(row, { fieldCaption: e.target.value })}
                        className="w-44 px-2.5 py-1 rounded-md border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:outline-none focus:border-primary"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getControlTypeBadgeClass(
                          row.controlType
                        )}`}
                      >
                        {row.controlType}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <ToggleSwitch
                        checked={Boolean(row.isActive)}
                        onChange={(v) => onUpdateRow(row, { isActive: v })}
                      />
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-secondary-sub">
                      {row.dataType || "varchar"}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <div className="inline-flex items-center border border-line dark:border-slate-700 rounded-md bg-white dark:bg-slate-800">
                        <button
                          type="button"
                          onClick={() => onUpdateRow(row, { columnWidth: Math.max(1, widthVal - 1) })}
                          className="px-2 py-0.5 text-slate-500 hover:text-primary"
                        >
                          -
                        </button>
                        <span className="px-2 font-semibold min-w-[32px] text-center">{widthVal}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateRow(row, { columnWidth: widthVal + 1 })}
                          className="px-2 py-0.5 text-slate-500 hover:text-primary"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <ToggleSwitch
                        checked={Boolean(row.isEditable)}
                        onChange={(v) => onUpdateRow(row, { isEditable: v })}
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <ToggleSwitch
                        checked={Boolean(row.isVisible)}
                        onChange={(v) => onUpdateRow(row, { isVisible: v })}
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <ToggleSwitch
                        checked={Boolean(row.isSortable)}
                        onChange={(v) => onUpdateRow(row, { isSortable: v })}
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <ToggleSwitch
                        checked={Boolean(row.isFilterable)}
                        onChange={(v) => onUpdateRow(row, { isFilterable: v })}
                      />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <ToggleSwitch
                        checked={Boolean(row.isMandatory)}
                        onChange={(v) => onUpdateRow(row, { isMandatory: v })}
                      />
                    </td>
                    <td className="px-3 py-2 text-center text-secondary-sub whitespace-nowrap">
                      {row.isUserDefinedField && row.controlSettingClientId ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditUdf(row)}
                            className="p-1.5 rounded text-primary hover:bg-primary/10"
                            title="Edit UDF"
                          >
                            <FontAwesomeIcon icon={faPenToSquare} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteUdf(row)}
                            className="p-1.5 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                            title="Delete UDF"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </div>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
