import { useMemo, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileLines, faLayerGroup, faSave, faSpinner, faXmark } from "@fortawesome/free-solid-svg-icons";
import {
  FormInput,
  FormRadio,
  FormSelect,
  type FormOption,
} from "../../../../common/components/Forms";
import type { LookupSourceOption } from "../../usecontrolsettings/types/ControlSetting.types";
import { CONTROL_TYPES, DATA_TYPES, ToggleSwitch } from "./ControlSettingHelpers";

export type AddFieldType = "Tab" | "Section" | "Field";

export interface AddModalState {
  editingClientId?: number | null;
  fieldType: AddFieldType;
  tabName: string;
  sectionName: string;
  tableName: string;
  fieldName: string;
  caption: string;
  controlType: string;
  dataType: string;
  maxLength: string;
  displayOrder: number;
  columnWidth: number;
  lookupOptions: string;
  lookupSource: string;
  isVisible: boolean;
  isEditable: boolean;
  isMandatory: boolean;
  isFrozen: boolean;
  isInList: boolean;
}

interface AddFieldModalProps {
  isOpen: boolean;
  saving: boolean;
  form: AddModalState;
  existingTabs: string[];
  existingSections: string[];
  lookupSources: LookupSourceOption[];
  onChange: (updater: (prev: AddModalState) => AddModalState) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}

export default function AddFieldModal({
  isOpen,
  saving,
  form,
  existingTabs,
  existingSections,
  lookupSources,
  onChange,
  onClose,
  onSubmit,
}: AddFieldModalProps) {
  const fieldTypeOptions: FormOption[] = useMemo(
    () => [
      { label: "Tab", value: "Tab" },
      { label: "Section", value: "Section" },
      { label: "Field", value: "Field" },
    ],
    []
  );

  const tabOptions: FormOption[] = useMemo(
    () => existingTabs.map((t) => ({ label: t, value: t })),
    [existingTabs]
  );

  const sectionOptions: FormOption[] = useMemo(
    () => existingSections.map((s) => ({ label: s, value: s })),
    [existingSections]
  );

  const controlTypeOptions: FormOption[] = useMemo(
    () => CONTROL_TYPES.map((ct) => ({ label: ct, value: ct })),
    []
  );

  const dataTypeOptions: FormOption[] = useMemo(
    () => DATA_TYPES.map((dt) => ({ label: dt, value: dt })),
    []
  );

  const lookupSourceOptions: FormOption[] = useMemo(
    () => [{ label: "None", value: "" }, ...lookupSources.map((src) => ({ label: src.label, value: src.value }))],
    [lookupSources]
  );

  if (!isOpen) return null;

  const isEditing = Boolean(form.editingClientId && form.editingClientId > 0);
  const title = isEditing
    ? "Edit Field"
    : form.fieldType === "Tab"
      ? "Add Tab"
      : form.fieldType === "Section"
        ? "Add Section"
        : "Add Field";
  const subtitle =
    form.fieldType === "Tab"
      ? "Configure a new tab for your form layout"
      : form.fieldType === "Section"
        ? "Configure a new section container"
        : "Configure a new field for your table";

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2">
      <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs animate-fade-in" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-line dark:border-slate-800 animate-scale-in">
        <div className="px-6 py-4 bg-[#004c9e] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
              <FontAwesomeIcon icon={faFileLines} />
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight">{title}</h3>
              <p className="text-xs text-blue-100">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-5 max-h-[78vh] overflow-y-auto text-xs">
          <div className="px-4 py-3 rounded-xl border border-line dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2 font-bold text-secondary dark:text-white">
              <FontAwesomeIcon icon={faLayerGroup} className="text-[#004c9e]" />
              <span>Field Type</span>
            </div>
            <FormRadio
              name="fieldType"
              value={form.fieldType}
              options={fieldTypeOptions}
              onChange={(val) => onChange((p) => ({ ...p, fieldType: val as AddFieldType }))}
              className="w-auto"
            />
          </div>

          {form.fieldType === "Tab" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FormInput
                  label="Tab Name"
                  required
                  maxLength={50}
                  value={form.tabName}
                  onChange={(val) => onChange((p) => ({ ...p, tabName: val }))}
                  placeholder="e.g. SalesOrganization"
                />
                <div className="text-right text-[10px] text-slate-400 mt-0.5">{form.tabName.length}/50</div>
              </div>
              <div>
                <FormInput
                  label="Caption"
                  required
                  maxLength={50}
                  value={form.caption}
                  onChange={(val) => onChange((p) => ({ ...p, caption: val }))}
                  placeholder="e.g. Sales & Organization"
                />
                <div className="text-right text-[10px] text-slate-400 mt-0.5">{form.caption.length}/50</div>
              </div>
              <FormInput
                label="Display Order"
                type="number"
                value={form.displayOrder}
                onChange={(val) => onChange((p) => ({ ...p, displayOrder: Number(val) }))}
              />
            </div>
          )}

          {form.fieldType === "Section" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormSelect
                label="Tab Name"
                value={form.tabName}
                options={tabOptions}
                placeholder="Select Tab Name"
                onChange={(val) => onChange((p) => ({ ...p, tabName: val }))}
              />
              <div>
                <FormInput
                  label="Section Name"
                  required
                  maxLength={50}
                  value={form.sectionName}
                  onChange={(val) => onChange((p) => ({ ...p, sectionName: val }))}
                  placeholder="e.g. CallerInformation"
                />
                <div className="text-right text-[10px] text-slate-400 mt-0.5">{form.sectionName.length}/50</div>
              </div>
              <div>
                <FormInput
                  label="Caption"
                  required
                  maxLength={50}
                  value={form.caption}
                  onChange={(val) => onChange((p) => ({ ...p, caption: val }))}
                  placeholder="e.g. Caller Information"
                />
                <div className="text-right text-[10px] text-slate-400 mt-0.5">{form.caption.length}/50</div>
              </div>
              <FormInput
                label="Display Order"
                type="number"
                value={form.displayOrder}
                onChange={(val) => onChange((p) => ({ ...p, displayOrder: Number(val) }))}
              />
            </div>
          )}

          {form.fieldType === "Field" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormSelect
                  label="Tab Name"
                  value={form.tabName}
                  options={tabOptions}
                  placeholder="Select Tab Name"
                  onChange={(val) => onChange((p) => ({ ...p, tabName: val }))}
                />
                <FormSelect
                  label="Section Name"
                  value={form.sectionName}
                  options={sectionOptions}
                  placeholder="Select Section Name"
                  onChange={(val) => onChange((p) => ({ ...p, sectionName: val }))}
                />
                <FormInput
                  label="Table Name"
                  value={form.tableName}
                  onChange={(val) => onChange((p) => ({ ...p, tableName: val }))}
                  placeholder="e.g. DepartmentMasterUDF"
                />
                <div>
                  <FormInput
                    label="Field Name"
                    required
                    maxLength={50}
                    value={form.fieldName}
                    onChange={(val) => onChange((p) => ({ ...p, fieldName: val }))}
                    placeholder="e.g. CategoryNameUDF"
                  />
                  <div className="text-right text-[10px] text-slate-400 mt-0.5">{form.fieldName.length}/50</div>
                </div>
                <div>
                  <FormInput
                    label="Caption"
                    required
                    maxLength={50}
                    value={form.caption}
                    onChange={(val) => onChange((p) => ({ ...p, caption: val }))}
                    placeholder="Display label for this field"
                  />
                  <div className="text-right text-[10px] text-slate-400 mt-0.5">{form.caption.length}/50</div>
                </div>
                <FormSelect
                  label="Control Type"
                  value={form.controlType}
                  options={controlTypeOptions}
                  onChange={(val) => onChange((p) => ({ ...p, controlType: val }))}
                />
                <FormSelect
                  label="Data Type"
                  value={form.dataType}
                  options={dataTypeOptions}
                  onChange={(val) => onChange((p) => ({ ...p, dataType: val }))}
                />
                <FormInput
                  label="Max Length"
                  type="number"
                  required
                  value={form.maxLength}
                  onChange={(val) => onChange((p) => ({ ...p, maxLength: val }))}
                  placeholder="e.g. 100"
                />
                <FormInput
                  label="Display Order"
                  type="number"
                  value={form.displayOrder}
                  onChange={(val) => onChange((p) => ({ ...p, displayOrder: Number(val) }))}
                />
                <FormInput
                  label="Width (1-12 Columns)"
                  type="number"
                  value={form.columnWidth}
                  onChange={(val) =>
                    onChange((p) => ({
                      ...p,
                      columnWidth: Math.min(12, Math.max(1, Number(val) || 1)),
                    }))
                  }
                />
              </div>

              {(form.controlType === "Dropdown" || form.controlType === "MultipleDropdown") && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput
                    label="Lookup Options (comma-separated)"
                    value={form.lookupOptions}
                    onChange={(val) => onChange((p) => ({ ...p, lookupOptions: val }))}
                    placeholder="e.g. North, South, East, West"
                  />
                  <FormSelect
                    label="Lookup Source"
                    value={form.lookupSource}
                    options={lookupSourceOptions}
                    placeholder="None"
                    onChange={(val) => onChange((p) => ({ ...p, lookupSource: val }))}
                  />
                </div>
              )}

              <div className="p-4 rounded-xl border border-line dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-secondary dark:text-white">
                    FIELD PROPERTIES
                  </span>
                  <span className="text-[11px] text-secondary-sub">Set field behavior and display rules</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">Is Visible</span>
                    <ToggleSwitch
                      checked={form.isVisible}
                      activeColor="bg-emerald-500"
                      onChange={(v) => onChange((p) => ({ ...p, isVisible: v }))}
                    />
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 flex items-center justify-between">
                    <span className="font-semibold text-purple-700 dark:text-purple-300">Is Editable</span>
                    <ToggleSwitch
                      checked={form.isEditable}
                      activeColor="bg-purple-600"
                      onChange={(v) => onChange((p) => ({ ...p, isEditable: v }))}
                    />
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-line dark:border-slate-700 flex items-center justify-between">
                    <span className="font-semibold text-secondary-body dark:text-slate-300">Is Mandatory</span>
                    <ToggleSwitch
                      checked={form.isMandatory}
                      activeColor="bg-rose-500"
                      onChange={(v) => onChange((p) => ({ ...p, isMandatory: v }))}
                    />
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-line dark:border-slate-700 flex items-center justify-between">
                    <span className="font-semibold text-secondary-body dark:text-slate-300">Is Frozen</span>
                    <ToggleSwitch
                      checked={form.isFrozen}
                      onChange={(v) => onChange((p) => ({ ...p, isFrozen: v }))}
                    />
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-line dark:border-slate-700 flex items-center justify-between">
                    <span className="font-semibold text-secondary-body dark:text-slate-300">Is In List</span>
                    <ToggleSwitch
                      checked={form.isInList}
                      onChange={(v) => onChange((p) => ({ ...p, isInList: v }))}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-line dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-line dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FontAwesomeIcon icon={faXmark} />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#004c9e] hover:bg-[#003b7a] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <FontAwesomeIcon icon={saving ? faSpinner : faSave} spin={saving} />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
