import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faSliders, faSpinner, faXmark } from "@fortawesome/free-solid-svg-icons";
import type {
  ControlSettingItem,
  ControlSettingUserRequest,
} from "../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import { controlSettingService } from "../../../modules/settings/usecontrolsettings/services/ControlSettingService";

interface ConfigureColumnsModalProps {
  isOpen: boolean;
  onClose: () => void;
  formId: number;
  userId: number;
  userRoleId: number;
  settings: ControlSettingItem[];
  onSaved: () => void;
}

export default function ConfigureColumnsModal({
  isOpen,
  onClose,
  formId,
  userId,
  settings,
  onSaved,
}: ConfigureColumnsModalProps) {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ControlSettingItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRows([...settings].sort((a, b) => a.displayOrder - b.displayOrder));
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!formId || rows.length === 0) {
      onClose();
      return;
    }
    setSaving(true);
    try {
      const payload: ControlSettingUserRequest[] = rows.map((r, idx) => ({
        userMasterId: userId,
        controlSettingMasterId: r.controlSettingMasterId,
        displayOrder: r.displayOrder || idx + 1,
        columnWidth: r.columnWidth || 4,
        isVisible: r.isVisible,
      }));
      await controlSettingService.saveUserOverrides(payload);
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2">
      <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-line dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-line dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-secondary dark:text-white">
              Configure Columns &amp; Fields
            </h3>
            <p className="text-xs text-secondary-sub dark:text-slate-400">
              Form ID: {formId || "Not Assigned"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          {rows.length === 0 ? (
            <div className="py-8 text-center text-xs text-secondary-sub">
              No ControlSettingMaster rows found for FormId {formId}. Add fields in{" "}
              <span className="font-semibold text-primary">Settings → Control Setting</span>.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-secondary-sub">
                <tr>
                  <th className="px-3 py-2">Visible</th>
                  <th className="px-3 py-2">Field</th>
                  <th className="px-3 py-2">Caption</th>
                  <th className="px-3 py-2 w-24">Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line dark:divide-slate-800">
                {rows.map((row, idx) => (
                  <tr key={row.controlSettingMasterId || row.fieldName}>
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={row.isVisible}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, isVisible: e.target.checked } : item
                            )
                          )
                        }
                        className="rounded border-slate-300 text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-3 py-2 font-mono text-secondary-sub">{row.fieldName}</td>
                    <td className="px-3 py-2 text-secondary-body dark:text-slate-200">{row.fieldCaption}</td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={row.displayOrder}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, displayOrder: Number(e.target.value) } : item
                            )
                          )
                        }
                        className="w-20 px-2.5 py-1 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="px-5 py-3 border-t border-line dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/control-setting?formId=${formId}&pageName=LIST`);
            }}
            className="px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/5 text-primary text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-primary/10"
          >
            <FontAwesomeIcon icon={faSliders} />
            <span>Field Configurations</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-line dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || rows.length === 0}
              onClick={() => void handleSave()}
              className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
