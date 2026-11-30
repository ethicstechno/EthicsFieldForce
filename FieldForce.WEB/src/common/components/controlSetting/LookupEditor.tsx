import { useState, useEffect, useRef, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTrash, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import Modal from "../Modal";

export interface LookupEditorValueItem {
  srNo: number;
  label?: string;
  value: string;
  isDefault?: boolean;
}

interface LookupEditorProps {
  isOpen: boolean;
  values?: LookupEditorValueItem[];
  onSave: (values: LookupEditorValueItem[]) => void;
  onClose: () => void;
  title?: string;
  description?: string;
}

export default function LookupEditor({
  isOpen,
  values = [],
  onSave,
  onClose,
  title = "Dropdown Options",
  description = "Type your options below. Empty lines will be ignored.",
}: LookupEditorProps) {
  const [list, setList] = useState<{ srNo: number; value: string; isDefault?: boolean }[]>(() => {
    if (values.length > 0) {
      return values.map((v, i) => ({
        srNo: i + 1,
        value: v.value || v.label || "",
        isDefault: !!v.isDefault,
      }));
    }
    return [
      { srNo: 1, value: "", isDefault: false },
      { srNo: 2, value: "", isDefault: false },
      { srNo: 3, value: "", isDefault: false },
    ];
  });

  const [error, setError] = useState<string>("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isOpen) {
      setError("");
      setList(
        values.length > 0
          ? values.map((v, i) => ({
              srNo: i + 1,
              value: v.value || v.label || "",
              isDefault: !!v.isDefault,
            }))
          : [
              { srNo: 1, value: "", isDefault: false },
              { srNo: 2, value: "", isDefault: false },
              { srNo: 3, value: "", isDefault: false },
            ]
      );

      if (values.length === 0) {
        setTimeout(() => {
          inputRefs.current[0]?.focus();
        }, 100);
      }
    }
  }, [isOpen, values]);

  // Real-time duplicate tracking for visual feedback
  const duplicateIndices = useMemo(() => {
    const dup = new Set<number>();
    const seenMap = new Map<string, number>();

    list.forEach((item, idx) => {
      const v = (item.value || "").trim().toLowerCase();
      if (v) {
        if (seenMap.has(v)) {
          dup.add(seenMap.get(v)!);
          dup.add(idx);
        } else {
          seenMap.set(v, idx);
        }
      }
    });

    return dup;
  }, [list]);

  const addRow = () => {
    setError("");
    const newIdx = list.length;
    setList([...list, { srNo: newIdx + 1, value: "", isDefault: false }]);

    setTimeout(() => {
      inputRefs.current[newIdx]?.focus();
    }, 100);
  };

  const updateRow = (index: number, val: string) => {
    setError("");
    const updated = [...list];
    updated[index] = { ...updated[index], value: val };
    setList(updated);
  };

  const handleToggleDefault = (index: number) => {
    setError("");
    setList((prev) =>
      prev.map((item, i) => ({
        ...item,
        isDefault: i === index ? !item.isDefault : false,
      }))
    );
  };

  const removeRow = (index: number) => {
    setError("");
    const filtered = list.filter((_, i) => i !== index);
    setList(filtered.map((item, i) => ({ ...item, srNo: i + 1 })));
  };

  const handleSave = () => {
    const validRows = list
      .map((item) => ({
        value: (item.value || "").trim(),
        isDefault: !!item.isDefault,
      }))
      .filter((item) => item.value !== "");

    if (validRows.length === 0) {
      setError("Please enter at least one option.");
      return;
    }

    // Duplicate check
    const seen = new Set<string>();
    for (const item of validRows) {
      const lower = item.value.toLowerCase();
      if (seen.has(lower)) {
        setError(`Duplicate option "${item.value}" is not allowed. Each option must have a unique value.`);
        return;
      }
      seen.add(lower);
    }

    setError("");
    onSave(
      validRows.map((item, idx) => ({
        srNo: idx + 1,
        label: item.value,
        value: item.value,
        isDefault: item.isDefault,
      }))
    );
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <div className="pt-2">
        <p className="text-[12px] text-[#64748B] dark:text-slate-400 mb-3 px-1">{description}</p>

        {/* Validation Error Message */}
        {error && (
          <div className="flex items-center gap-2 px-3.5 py-2 mb-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs rounded-xl shadow-2xs">
            <FontAwesomeIcon icon={faTriangleExclamation} className="text-rose-500 text-xs shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {/* Seamless Grouped Container with Header */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-2xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] overflow-hidden">
          {/* Table Header */}
          <div className="flex items-center px-3 py-2.5 bg-[#F8FAFC] dark:bg-slate-800 border-b border-[#E2E8F0] dark:border-slate-700 text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-wider select-none">
            <div className="w-16 text-center shrink-0">Default</div>
            <div className="w-14 text-center shrink-0">Sr No</div>
            <div className="flex-1 px-3">Label</div>
            <div className="w-16 text-center shrink-0">Delete</div>
          </div>

          <div className="max-h-[290px] overflow-y-auto custom-scrollbar">
            {list.length === 0 ? (
              <div className="text-center py-8 text-[#94A3B8] dark:text-slate-500 text-[12px] italic">
                No options added yet. Click &quot;Add Another Option&quot; below.
              </div>
            ) : (
              list.map((item, idx) => {
                const isDup = duplicateIndices.has(idx);

                return (
                  <div
                    key={idx}
                    className={`group flex items-center px-3 py-2 border-b border-[#F1F5F9] dark:border-slate-800/80 last:border-b-0 transition-colors ${
                      isDup
                        ? "bg-rose-50/40 dark:bg-rose-950/30"
                        : item.isDefault
                        ? "bg-primary/[0.03] dark:bg-primary/[0.1] hover:bg-primary/[0.06] dark:hover:bg-primary/[0.15]"
                        : "hover:bg-[#F8FAFC] dark:hover:bg-slate-800/50"
                    }`}
                  >
                    {/* 1. Checkbox */}
                    <div className="w-16 flex justify-center items-center shrink-0">
                      <label
                        className="cursor-pointer flex items-center justify-center p-1 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                        title={item.isDefault ? "Default Option (click to unset)" : "Set as default option"}
                      >
                        <input
                          type="checkbox"
                          checked={!!item.isDefault}
                          onChange={() => handleToggleDefault(idx)}
                          className="w-4 h-4 text-primary border-gray-300 dark:border-slate-600 rounded focus:ring-primary focus:ring-1 cursor-pointer accent-primary"
                        />
                      </label>
                    </div>

                    {/* 2. SR No */}
                    <div
                      className={`w-14 text-[12px] font-bold text-center select-none shrink-0 ${
                        isDup ? "text-rose-500" : item.isDefault ? "text-primary" : "text-[#64748B] dark:text-slate-400"
                      }`}
                    >
                      {idx + 1}.
                    </div>

                    {/* 3. Label */}
                    <div className="flex-1 min-w-0 px-2">
                      <input
                        ref={(el) => {
                          inputRefs.current[idx] = el;
                        }}
                        value={item.value}
                        onChange={(e) => updateRow(idx, e.target.value)}
                        placeholder="Enter option..."
                        className={`w-full bg-white dark:bg-slate-800 border rounded-lg px-3 py-1.5 text-[13px] font-medium outline-none transition-all placeholder:font-normal shadow-2xs ${
                          isDup
                            ? "border-rose-300 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 placeholder:text-rose-300 dark:placeholder:text-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-200"
                            : item.isDefault
                            ? "border-primary/40 focus:border-primary focus:ring-2 focus:ring-primary/10 text-slate-800 dark:text-slate-100"
                            : "border-gray-200 dark:border-slate-700 focus:border-primary focus:ring-2 focus:ring-primary/10 text-[#1E293B] dark:text-slate-100 placeholder:text-[#94A3B8] dark:placeholder:text-slate-500"
                        }`}
                      />
                    </div>

                    {/* 4. Delete */}
                    <div className="w-16 flex justify-center items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-rose-950/40 transition-all cursor-pointer"
                        title="Delete option"
                      >
                        <FontAwesomeIcon icon={faTrash} className="text-[12px]" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="bg-[#F8FAFC] dark:bg-slate-800/60 p-1.5 border-t border-[#F1F5F9] dark:border-slate-800">
            <button
              type="button"
              onClick={addRow}
              className="w-full py-2 rounded-xl text-[12px] font-bold text-primary hover:bg-primary/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
              Add Another Option
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-3 mt-6 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-xl text-[13px] font-bold text-[#64748B] dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-slate-200 hover:bg-[#F1F5F9] dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="px-6 py-2.5 bg-primary text-white rounded-xl text-[13px] font-bold hover:bg-primary-hover shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all active:scale-95 cursor-pointer"
        >
          Save
        </button>
      </div>
    </Modal>
  );
}
