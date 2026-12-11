// ============================================================================
// Section 1: Imports
// ============================================================================
import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFilter,
  faXmark,
  faSliders,
  faHeading,
  faFont,
  faDatabase,
  faHashtag,
  faKey,
  faLayerGroup,
  faTerminal,
  faSearch,
  faCog,
  faAsterisk,
  faCheck,
  faFloppyDisk,
  faSpinner,
  faPen,
} from "@fortawesome/free-solid-svg-icons";
import Modal from "../../../../common/components/Modal";
import { useAlert } from "../../../../common/components/AlertModal";
import {
  FormInput,
  FormSelect,
  FormTextarea,
  FormRadio,
} from "../../../../common/components/Forms";
import LookupEditor, {
  type LookupEditorValueItem,
} from "../../../../common/components/controlSetting/LookupEditor";
import type { DashboardComponentFilterItem } from "../services/DashboardComponentSettingService";
import {
  dashboardComponentFilterSave,
  getDashboardFilterLookupSources,
  getDashboardFilterLookupCodes,
} from "../services/DashboardComponentSettingService";

// ============================================================================
// Section 2: Types, Interfaces & Top-Level Constants/Helpers
// ============================================================================

const CONTROL_TYPES = [
  { label: "Dropdown", value: "Dropdown" },
  { label: "MultiSelect", value: "MultiSelect" },
  { label: "TextBox", value: "TextBox" },
  { label: "Date", value: "Date" },
  { label: "DateRange", value: "DateRange" },
  { label: "CheckBox", value: "CheckBox" },
];

function getDataTypeOptions(controlType: string): { label: string; value: string }[] {
  switch (controlType) {
    case "TextBox":
      return [
        { label: "String", value: "string" },
        { label: "Int", value: "int" },
        { label: "Decimal", value: "decimal" },
      ];
    case "Dropdown":
      return [
        { label: "String", value: "string" },
        { label: "Int", value: "int" },
        { label: "Decimal", value: "decimal" },
      ];
    case "MultiSelect":
      return [{ label: "String", value: "string" }];
    case "CheckBox":
      return [{ label: "Boolean", value: "boolean" }];
    case "Date":
    case "DateRange":
      return [{ label: "Date", value: "date" }];
    default:
      return [
        { label: "String", value: "string" },
        { label: "Int", value: "int" },
        { label: "Decimal", value: "decimal" },
        { label: "Date", value: "date" },
        { label: "Boolean", value: "boolean" },
      ];
  }
}

interface MasterFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filterToEdit: DashboardComponentFilterItem | null;
  onSaveSuccess: (savedFilter: DashboardComponentFilterItem) => void;
}

// ============================================================================
// Section 3: Component Function + State Declarations
// ============================================================================

export default function MasterFilterModal({
  isOpen,
  onClose,
  filterToEdit,
  onSaveSuccess,
}: MasterFilterModalProps) {
  const { showAlert } = useAlert();
  const [form, setForm] = useState<DashboardComponentFilterItem>({
    dashboardComponentFilterId: 0,
    dashboardComponentId: 0,
    controlName: "",
    controlType: "Dropdown",
    fieldName: "",
    fieldCaption: "",
    dataType: "string",
    lookupSource: "LookupOptions",
    lookupCode: "",
    lookupQuery: "",
    defaultValue: "",
    defaultQuery: "",
    searchCriteria: "",
    displayOrder: 1,
    isMandatory: false,
    isActive: true,
  });

  const [dropdownSource, setDropdownSource] = useState<"List" | "Lookup" | "Query">("List");
  const [lookupValues, setLookupValues] = useState<LookupEditorValueItem[]>([]);
  const [isLookupEditorOpen, setIsLookupEditorOpen] = useState(false);

  const [lookupSourceOptions, setLookupSourceOptions] = useState<string[]>([]);
  const [lookupCodeOptions, setLookupCodeOptions] = useState<string[]>([]);
  const [loadingLookups, setLoadingLookups] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const isDropdownOrMultiSelect =
    form.controlType === "Dropdown" || form.controlType === "MultiSelect";

  const isLookupOptions =
    (form.lookupSource || "").trim().toLowerCase() === "lookupoptions";

  // ============================================================================
  // Section 4: useEffect Hooks (Contiguous Block)
  // ============================================================================

  useEffect(() => {
    if (isOpen) {
      setErrors({});
      setIsLookupEditorOpen(false);

      if (filterToEdit) {
        setForm({
          ...filterToEdit,
          isMandatory: !!filterToEdit.isMandatory,
          isActive: filterToEdit.isActive !== false,
        });

        const explicitSource = filterToEdit.dropdownSource;
        const lkQuery = (filterToEdit.lookupQuery || "").trim();
        const lkSource = (filterToEdit.lookupSource || "").trim();
        const lkCode = (filterToEdit.lookupCode || "").trim();

        if (explicitSource === "Lookup" || explicitSource === "Query" || explicitSource === "List") {
          setDropdownSource(explicitSource);
          if (explicitSource === "List" && lkQuery.startsWith("[")) {
            try {
              const parsed = JSON.parse(lkQuery);
              if (Array.isArray(parsed)) {
                setLookupValues(
                  parsed.map((item: any, idx: number) => {
                    const itemVal = String(item.value ?? item.label ?? "");
                    const isDef = Boolean(
                      item.isDefault ?? item.IsDefault ?? (filterToEdit.defaultValue && filterToEdit.defaultValue === itemVal)
                    );
                    return {
                      srNo: idx + 1,
                      label: String(item.label ?? item.value ?? ""),
                      value: itemVal,
                      isDefault: isDef,
                    };
                  })
                );
              }
            } catch {
              setLookupValues([]);
            }
          } else {
            setLookupValues([]);
          }
        } else if (lkQuery.startsWith("[")) {
          try {
            const parsed = JSON.parse(lkQuery);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setDropdownSource("List");
              setLookupValues(
                parsed.map((item: any, idx: number) => {
                  const itemVal = String(item.value ?? item.label ?? "");
                  const isDef = Boolean(
                    item.isDefault ?? item.IsDefault ?? (filterToEdit.defaultValue && filterToEdit.defaultValue === itemVal)
                  );
                  return {
                    srNo: idx + 1,
                    label: String(item.label ?? item.value ?? ""),
                    value: itemVal,
                    isDefault: isDef,
                  };
                })
              );
            } else {
              setDropdownSource("List");
              setLookupValues([]);
            }
          } catch {
            setDropdownSource("Query");
            setLookupValues([]);
          }
        } else if (lkSource || lkCode) {
          setDropdownSource("Lookup");
          setLookupValues([]);
        } else if (lkQuery) {
          setDropdownSource("Query");
          setLookupValues([]);
        } else {
          setDropdownSource("List");
          setLookupValues([]);
        }
      } else {
        setForm({
          dashboardComponentFilterId: 0,
          dashboardComponentId: 0,
          controlName: "",
          controlType: "Dropdown",
          fieldName: "",
          fieldCaption: "",
          dataType: "string",
          lookupSource: "",
          lookupCode: "",
          lookupQuery: "",
          defaultValue: "",
          defaultQuery: "",
          searchCriteria: "",
          displayOrder: 1,
          isMandatory: false,
          isActive: true,
        });
        setDropdownSource("List");
        setLookupValues([]);
      }

      const fetchDynamicLookups = async () => {
        setLoadingLookups(true);
        try {
          const [sources, codes] = await Promise.all([
            getDashboardFilterLookupSources().catch(() => []),
            getDashboardFilterLookupCodes().catch(() => []),
          ]);

          if (sources && sources.length > 0) {
            setLookupSourceOptions(sources);
          }
          if (codes && codes.length > 0) {
            setLookupCodeOptions(codes);
          }
        } catch {
          // ignore
        } finally {
          setLoadingLookups(false);
        }
      };

      fetchDynamicLookups();
    }
  }, [isOpen, filterToEdit]);

  // ============================================================================
  // Section 5: Handler Functions
  // ============================================================================

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!form.controlType?.trim()) errs.controlType = "Control Type is required";
    if (!form.fieldCaption?.trim()) errs.fieldCaption = "Field Caption is required";

    if (isDropdownOrMultiSelect) {
      if (dropdownSource === "List") {
        const validValues = lookupValues.filter(
          (v) => (v.label && v.label.trim() !== "") || (v.value && v.value.trim() !== "")
        );
        if (validValues.length === 0) {
          errs.lookupValues = "At least one option must be added for Dropdown.";
        } else {
          const seenValues = new Set<string>();
          const seenLabels = new Set<string>();
          for (const item of validValues) {
            const vKey = (item.value || item.label || "").trim().toLowerCase();
            const lKey = (item.label || item.value || "").trim().toLowerCase();
            if (seenValues.has(vKey)) {
              errs.lookupValues = `Duplicate option value "${item.value || item.label}" found. Each option must have a unique value.`;
              break;
            }
            seenValues.add(vKey);
            if (seenLabels.has(lKey)) {
              errs.lookupValues = `Duplicate option label "${item.label || item.value}" found. Each option must have a unique label.`;
              break;
            }
            seenLabels.add(lKey);
          }
        }
      } else if (dropdownSource === "Lookup") {
        if (!form.lookupSource?.trim()) {
          errs.lookupSource = "Lookup Source is required";
        }
        if (isLookupOptions && !form.lookupCode?.trim()) {
          errs.lookupCode = "Lookup Code is required for LookupOptions";
        }
      } else if (dropdownSource === "Query") {
        if (!form.lookupQuery?.trim()) {
          errs.lookupQuery = "Lookup Query is required";
        }
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      let finalFieldName = form.fieldName?.trim() || "";
      let finalControlName = form.controlName?.trim() || "";
      let finalLookupSource = form.lookupSource?.trim() || "";
      let finalLookupCode = form.lookupCode?.trim() || "";
      let finalLookupQuery = form.lookupQuery?.trim() || "";

      let finalDefaultValue = form.defaultValue?.trim() || "";

      if (isDropdownOrMultiSelect) {
        if (dropdownSource === "List") {
          const validValues = lookupValues
            .filter((v) => (v.label && v.label.trim() !== "") || (v.value && v.value.trim() !== ""))
            .map((v, idx) => ({
              srNo: idx + 1,
              label: (v.label || v.value || "").trim(),
              value: (v.value || v.label || "").trim(),
              isDefault: !!v.isDefault,
            }));

          const jsonOptions = JSON.stringify(
            validValues.map((v) => ({
              label: v.label || v.value,
              value: v.value || v.label,
              isDefault: !!v.isDefault,
            }))
          );

          finalLookupSource = "";
          finalLookupCode = "";
          finalLookupQuery = jsonOptions;

          const defaultOption = validValues.find((v) => v.isDefault);
          if (defaultOption) {
            finalDefaultValue = defaultOption.value || defaultOption.label || "";
          }

          const generatedName =
            finalFieldName ||
            form.fieldCaption?.replace(/[^a-zA-Z0-9_]/g, "") ||
            "customDropdown";
          finalFieldName = generatedName;
          finalControlName = generatedName;
        } else if (dropdownSource === "Lookup") {
          finalLookupQuery = "";
          if (isLookupOptions && finalLookupCode) {
            finalFieldName = finalLookupCode;
            finalControlName = finalLookupCode;
          } else {
            finalLookupCode = "";
            finalFieldName = finalFieldName || form.fieldCaption?.replace(/[^a-zA-Z0-9_]/g, "") || "";
            finalControlName = finalControlName || finalFieldName;
          }
        } else if (dropdownSource === "Query") {
          finalLookupSource = "";
          finalLookupCode = "";
          finalFieldName = finalFieldName || form.fieldCaption?.replace(/[^a-zA-Z0-9_]/g, "") || "QueryFilter";
          finalControlName = finalControlName || finalFieldName;
        }
      } else {
        finalFieldName = finalFieldName || form.fieldCaption?.replace(/[^a-zA-Z0-9_]/g, "") || "";
        finalControlName = finalControlName || finalFieldName;
      }

      const payload = {
        ...form,
        fieldName: finalFieldName,
        controlName: finalControlName,
        lookupSource: finalLookupSource,
        lookupCode: finalLookupCode,
        lookupQuery: finalLookupQuery,
        defaultValue: finalDefaultValue,
        dashboardComponentId: 0, // Standalone master filter
        isDeleted: false,
      };

      const res = await dashboardComponentFilterSave(payload);
      if (res && res.code === 200) {
        const savedId = Number(res.data || form.dashboardComponentFilterId || 0);
        onSaveSuccess({
          ...form,
          fieldName: finalFieldName,
          controlName: finalControlName,
          lookupSource: finalLookupSource,
          lookupCode: finalLookupCode,
          lookupQuery: finalLookupQuery,
          defaultValue: finalDefaultValue,
          dropdownSource: dropdownSource,
          dashboardComponentFilterId: savedId > 0 ? savedId : form.dashboardComponentFilterId,
        });
        onClose();
      } else {
        showAlert(res?.message || "Failed to save master filter", {
          title: "Master Filter",
          variant: "danger",
        });
      }
    } catch {
      showAlert("Error occurred while saving master filter", {
        title: "Master Filter",
        variant: "danger",
      });
    } finally {
      setSaving(false);
    }
  };

  // ============================================================================
  // Section 6: Dynamic Layout & JSX Return
  // ============================================================================

  const validValuesCount = lookupValues.filter(
    (lv) => (lv.label && lv.label.trim() !== "") || (lv.value && lv.value.trim() !== "")
  ).length;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="max-w-4xl w-[95vw]"
        hideCloseButton={true}
        bodyClassName="p-0 overflow-hidden"
        footer={
          <div className="flex justify-end items-center gap-3 w-full px-6 py-3.5 bg-gray-50/70 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-all cursor-pointer shadow-2xs"
            >
              <FontAwesomeIcon icon={faXmark} className="text-xs" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover shadow-md shadow-primary/25 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {saving ? (
                <FontAwesomeIcon icon={faSpinner} spin className="text-xs" />
              ) : (
                <FontAwesomeIcon icon={faFloppyDisk} className="text-xs" />
              )}
              {saving ? "Saving..." : filterToEdit ? "Save Changes" : "Save Changes"}
            </button>
          </div>
        }
      >
        {/* Header Banner */}
        <div className="relative bg-primary px-6 py-4 text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-inner">
              <FontAwesomeIcon icon={faFilter} className="text-base" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                {filterToEdit ? "Edit Field" : "Add Field"}
              </h2>
              <p className="text-xs text-white/80 font-medium">
                Configure a new field for your dashboard
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-all border border-white/20 cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="text-sm" />
          </button>
        </div>

        {/* Modal Body Container with Scrollbar */}
        <div className="p-5 sm:p-6 flex flex-col gap-4 max-h-[calc(90vh-130px)] overflow-y-auto custom-scrollbar">
          {/* Form Inputs Grid with Left Color-Coded Icon Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 pt-0.5">
            {/* Field Caption (Left) */}
            <div className="col-span-1 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                <FontAwesomeIcon icon={faHeading} className="text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <FormInput
                  label="Caption *"
                  value={form.fieldCaption ?? ""}
                  onChange={(v) => {
                    setForm((p) => ({ ...p, fieldCaption: v }));
                    setErrors((e) => ({ ...e, fieldCaption: "" }));
                  }}
                  placeholder="Display label for this field"
                  error={errors.fieldCaption}
                />
              </div>
            </div>

            {/* Control Type (Right) */}
            <div className="col-span-1 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                <FontAwesomeIcon icon={faSliders} className="text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <FormSelect
                  label="Control Type *"
                  value={form.controlType}
                  onChange={(v) => {
                    const allowedTypes = getDataTypeOptions(v);
                    const currentValid = allowedTypes.some((dt) => dt.value === form.dataType);
                    setForm((p) => ({
                      ...p,
                      controlType: v,
                      dataType: currentValid ? p.dataType : allowedTypes[0]?.value || "string",
                    }));
                    setErrors((e) => ({ ...e, controlType: "" }));
                  }}
                  options={CONTROL_TYPES}
                  showSearch={false}
                  error={errors.controlType}
                />
              </div>
            </div>

            {/* Dropdown Source 3-way radio & options (when Dropdown / MultiSelect) */}
            {isDropdownOrMultiSelect && (
              <>
                <div className="col-span-1 sm:col-span-2 p-3.5 bg-primary/[0.03] rounded-2xl border border-primary/20 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center text-primary text-2xs">
                        <FontAwesomeIcon icon={faLayerGroup} />
                      </div>
                      <label className="text-xs font-bold text-gray-800">Dropdown Source</label>
                    </div>
                    <span className="text-[11px] text-gray-400">Choose how options are loaded</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-6 pt-0.5">
                    <FormRadio
                      label="List (Static)"
                      name="dropdownSource"
                      checked={dropdownSource === "List"}
                      onChange={() => {
                        setDropdownSource("List");
                        setForm((prev) => ({
                          ...prev,
                          lookupSource: "",
                          lookupCode: "",
                        }));
                        setErrors((e) => ({ ...e, lookupValues: "" }));
                      }}
                    />
                    <FormRadio
                      label="Lookup (System Source)"
                      name="dropdownSource"
                      checked={dropdownSource === "Lookup"}
                      onChange={() => {
                        setDropdownSource("Lookup");
                        setForm((prev) => ({
                          ...prev,
                          lookupQuery: "",
                        }));
                      }}
                    />
                    <FormRadio
                      label="Query (Dynamic SQL)"
                      name="dropdownSource"
                      checked={dropdownSource === "Query"}
                      onChange={() => {
                        setDropdownSource("Query");
                        setForm((prev) => ({
                          ...prev,
                          lookupSource: "",
                          lookupCode: "",
                        }));
                      }}
                    />
                  </div>
                </div>

                {/* Dropdown Options Box when List (Static) is selected */}
                {dropdownSource === "List" && (
                  <div className="col-span-1 sm:col-span-2 p-3 bg-[#F8FAFC] rounded-xl border border-dashed border-gray-300">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <label className="text-[12px] font-bold text-gray-800 block">Dropdown Options</label>
                          {(() => {
                            const defItem = lookupValues.find((v) => v.isDefault);
                            return defItem ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                                Default: {defItem.label || defItem.value}
                              </span>
                            ) : null;
                          })()}
                        </div>
                        <p className="text-[11px] text-gray-500">Configure values for this dropdown.</p>
                        {errors.lookupValues && (
                          <span className="text-[11px] text-red-500 font-semibold mt-1 block">
                            {errors.lookupValues}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsLookupEditorOpen(true)}
                        className="px-3.5 py-1.5 border border-primary text-primary hover:bg-primary/5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        Manage Values ({validValuesCount} items)
                      </button>
                    </div>
                  </div>
                )}

                {/* Lookup Source & Code when Lookup (System Source) is selected */}
                {dropdownSource === "Lookup" && (
                  <>
                    <div className="col-span-1 flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                        <FontAwesomeIcon icon={faDatabase} className="text-sm" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <FormSelect
                          label="Lookup Source *"
                          disabled={loadingLookups}
                          value={form.lookupSource ?? ""}
                          onChange={(v) => {
                            const isOpts = (v || "").trim().toLowerCase() === "lookupoptions";
                            setForm((p) => ({
                              ...p,
                              lookupSource: v,
                              lookupCode: isOpts ? p.lookupCode : "",
                              fieldName: isOpts ? (p.lookupCode || "") : p.fieldName,
                            }));
                            setErrors((e) => ({ ...e, lookupSource: "", lookupCode: "" }));
                          }}
                          options={[
                            { label: "-- Select Lookup Source --", value: "" },
                            ...lookupSourceOptions.map((opt) => ({ label: opt, value: opt })),
                          ]}
                          placeholder="Select Lookup Source..."
                          showSearch={true}
                          error={errors.lookupSource}
                        />
                      </div>
                    </div>

                    {isLookupOptions && (
                      <div className="col-span-1 flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                          <FontAwesomeIcon icon={faKey} className="text-sm" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <FormSelect
                            label="Lookup Code *"
                            disabled={loadingLookups}
                            value={form.lookupCode ?? ""}
                            onChange={(v) => {
                              setForm((p) => ({
                                ...p,
                                lookupCode: v,
                                fieldName: v || "",
                                controlName: v || "",
                              }));
                              setErrors((e) => ({ ...e, lookupCode: "" }));
                            }}
                            options={[
                              { label: "-- Select Lookup Code --", value: "" },
                              ...lookupCodeOptions.map((opt) => ({ label: opt, value: opt })),
                            ]}
                            placeholder="Select Lookup Code..."
                            showSearch={true}
                            error={errors.lookupCode}
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Lookup Query SQL textarea when Query (Dynamic SQL) is selected */}
                {dropdownSource === "Query" && (
                  <div className="col-span-1 sm:col-span-2 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                      <FontAwesomeIcon icon={faTerminal} className="text-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <FormTextarea
                        label="Lookup Query (SQL) *"
                        value={form.lookupQuery ?? ""}
                        onChange={(v) => {
                          setForm((p) => ({ ...p, lookupQuery: v }));
                          setErrors((e) => ({ ...e, lookupQuery: "" }));
                        }}
                        placeholder="SELECT Id AS Value, Name AS Label FROM CategoryMaster WHERE IsActive = 1"
                        error={errors.lookupQuery}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Field Name */}
            <div className="col-span-1 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                <FontAwesomeIcon icon={faFont} className="text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <FormInput
                  label="Field Name"
                  value={
                    isLookupOptions && dropdownSource !== "List"
                      ? (form.lookupCode || form.fieldName || "")
                      : (form.fieldName ?? "")
                  }
                  onChange={(v) => setForm((p) => ({ ...p, fieldName: v }))}
                  placeholder={
                    isLookupOptions && dropdownSource !== "List"
                      ? "Auto-set from Lookup Code"
                      : "e.g. CategoryNameUDF"
                  }
                  disabled={isLookupOptions && dropdownSource !== "List"}
                  error={errors.fieldName}
                />
              </div>
            </div>

            {/* Data Type */}
            <div className="col-span-1 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                <FontAwesomeIcon icon={faDatabase} className="text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <FormSelect
                  label="Data Type"
                  value={
                    getDataTypeOptions(form.controlType || "TextBox").some((dt) => dt.value === form.dataType)
                      ? (form.dataType ?? "string")
                      : getDataTypeOptions(form.controlType || "TextBox")[0]?.value || "string"
                  }
                  onChange={(v) => setForm((p) => ({ ...p, dataType: v }))}
                  options={getDataTypeOptions(form.controlType || "TextBox")}
                  showSearch={false}
                />
              </div>
            </div>

            {/* Display Order */}
            <div className="col-span-1 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                <FontAwesomeIcon icon={faHashtag} className="text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <FormInput
                  label="Display Order"
                  type="number"
                  value={String(form.displayOrder || "")}
                  onChange={(v) => setForm((p) => ({ ...p, displayOrder: parseInt(v) || 1 }))}
                />
              </div>
            </div>

            {/* Default Value */}
            <div className="col-span-1 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                <FontAwesomeIcon icon={faPen} className="text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <FormInput
                  label="Default Value"
                  value={form.defaultValue ?? ""}
                  onChange={(v) => setForm((p) => ({ ...p, defaultValue: v }))}
                  placeholder="e.g. 1 or Active"
                />
              </div>
            </div>

            {/* Search Criteria */}
            <div className="col-span-1 sm:col-span-2 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                <FontAwesomeIcon icon={faSearch} className="text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <FormTextarea
                  label="Search Criteria"
                  value={form.searchCriteria ?? ""}
                  onChange={(v) => setForm((p) => ({ ...p, searchCriteria: v }))}
                  placeholder="SELECT Top 1 Id FROM FinancialYear WHERE IsCurrent = 1"
                />
              </div>
            </div>

            {/* Default Query (SQL) */}
            <div className="col-span-1 sm:col-span-2 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-[22px] shadow-2xs">
                <FontAwesomeIcon icon={faTerminal} className="text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <FormTextarea
                  label="Default Query (SQL)"
                  value={form.defaultQuery ?? ""}
                  onChange={(v) => setForm((p) => ({ ...p, defaultQuery: v }))}
                  placeholder="SELECT Top 1 Id FROM FinancialYear WHERE IsCurrent = 1"
                />
              </div>
            </div>
          </div>

          {/* FIELD PROPERTIES (Toggles Card) */}
          <div className="bg-primary/[0.03] border border-primary/20 rounded-2xl p-2 sm:p-4.5 flex flex-col gap-3 mt-1 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center text-primary">
                  <FontAwesomeIcon icon={faCog} className="text-2xs" />
                </div>
                <span>Field Properties</span>
              </div>
              <span className="text-[11px] font-medium text-gray-400 hidden sm:inline">
                Set field behavior and display rules
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {/* Is Mandatory */}
              <div
                onClick={() => setForm((p) => ({ ...p, isMandatory: !p.isMandatory }))}
                className={`border rounded-xl p-2.5 sm:px-3 sm:py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-all shadow-2xs hover:shadow-xs select-none ${form.isMandatory
                    ? "bg-rose-50/70 border-rose-300 ring-1 ring-rose-200/60"
                    : "bg-white border-gray-200/90 hover:border-gray-300 hover:bg-gray-50/60"
                  }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${form.isMandatory ? "bg-rose-100 text-rose-600" : "bg-gray-100 text-gray-400"
                      }`}
                  >
                    <FontAwesomeIcon icon={faAsterisk} className="text-xs" />
                  </div>
                  <span
                    className={`text-xs whitespace-nowrap transition-colors ${form.isMandatory ? "text-rose-900 font-bold" : "text-gray-700 font-semibold"
                      }`}
                  >
                    Is Mandatory
                  </span>
                </div>
                <div
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out pointer-events-none ${form.isMandatory ? "bg-rose-500" : "bg-gray-200"
                    }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out ${form.isMandatory ? "translate-x-4" : "translate-x-0"
                      }`}
                  />
                </div>
              </div>

              {/* Is Active */}
              <div
                onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
                className={`border rounded-xl p-2.5 sm:px-3 sm:py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-all shadow-2xs hover:shadow-xs select-none ${form.isActive
                    ? "bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-200/60"
                    : "bg-white border-gray-200/90 hover:border-gray-300 hover:bg-gray-50/60"
                  }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${form.isActive ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-400"
                      }`}
                  >
                    <FontAwesomeIcon icon={faCheck} className="text-xs" />
                  </div>
                  <span
                    className={`text-xs whitespace-nowrap transition-colors ${form.isActive ? "text-emerald-900 font-bold" : "text-gray-700 font-semibold"
                      }`}
                  >
                    Is Active
                  </span>
                </div>
                <div
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out pointer-events-none ${form.isActive ? "bg-emerald-500" : "bg-gray-200"
                    }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out ${form.isActive ? "translate-x-4" : "translate-x-0"
                      }`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Sub-modal: LookupEditor for List (Static) options */}
      <LookupEditor
        isOpen={isLookupEditorOpen}
        values={lookupValues}
        onSave={(newValues) => {
          setLookupValues(newValues);
          setIsLookupEditorOpen(false);
          setErrors((e) => ({ ...e, lookupValues: "" }));
          const defaultItem = newValues.find((v) => v.isDefault);
          if (defaultItem) {
            setForm((p) => ({ ...p, defaultValue: defaultItem.value || defaultItem.label || "" }));
          }
        }}
        onClose={() => setIsLookupEditorOpen(false)}
      />
    </>
  );
}
