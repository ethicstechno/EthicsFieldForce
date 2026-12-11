import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { ControlSettingItem } from "../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import DynamicFormField, { type FieldDefinition } from "./DynamicFormField";
import FormAccordionSection from "./FormAccordionSection";
import CreatableContactSelect from "./CreatableContactSelect";
import type { AccountMasterContact } from "../../../modules/operations/partyDealer/services/PartyDealerService";
import { evaluateMandatoryCondition } from "../../utils/udfValidationUtils";
import { useAuth } from "../../hooks/useAuth";
import {
  extractCriteriaDependencies,
  parseStaticDropdownOptions,
  useDropdownOptions,
} from "../../hooks/useDropdownOptions";

interface DynamicFormLayoutProps {
  settings: ControlSettingItem[];
  formData: Record<string, unknown>;
  onChange: (fieldName: string, value: unknown) => void;
  isViewMode?: boolean;
  sectionFilter?: (sectionName: string) => boolean;
  hideAccordion?: boolean;
  sectionGridClass?: string;
  optionsOverrides?: Record<string, { label: string; value: string | number }[]>;
  requiredOverrides?: Record<string, boolean>;
  extraTabs?: Array<{ label: string; badge?: number; content: ReactNode }>;
  externalContacts?: AccountMasterContact[];
  onContactAdded?: (contact: AccountMasterContact) => void;
}

function mapControlType(controlType: string, dataType?: string | null): FieldDefinition["type"] {
  const lower = (controlType || "").trim().toLowerCase();
  if (lower === "checkbox" || lower === "boolean") return "checkbox";
  if (lower === "switch" || lower === "toggle") return "toggle";
  if (lower === "number" || lower === "numeric" || lower === "decimal" || lower === "integer") return "number";
  if (lower === "textarea" || lower === "multiline") return "textarea";
  if (lower === "date" || lower === "datepicker") return "date";
  if (lower === "datetime" || lower === "datetimepicker") return "datetime";
  if (lower === "time") return "time";
  if (lower === "dropdown" || lower === "select") return "select";
  if (lower === "multipledropdown" || lower === "multiselect") return "multiselect";
  if (lower === "radio") return "radio";
  if (lower === "phoneinput" || lower === "phone" || lower === "tel") return "phone";
  if (lower === "email") return "email";
  if (lower === "password") return "password";
  if (lower === "fileupload" || lower === "file" || lower === "image") return "file";
  if (lower === "button") return "button";
  if (!lower || lower === "textbox" || lower === "text") {
    const dt = (dataType || "").trim().toLowerCase();
    if (dt === "date" || dt === "datetime") return "date";
  }
  return "text";
}

const COL_SPAN_MAP: Record<number, string> = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
  4: "md:col-span-4",
  5: "md:col-span-5",
  6: "md:col-span-6",
  7: "md:col-span-7",
  8: "md:col-span-8",
  9: "md:col-span-9",
  10: "md:col-span-10",
  11: "md:col-span-11",
  12: "md:col-span-12",
};

function getGridColClass(columnWidth: number): string {
  const clamped = Math.min(12, Math.max(1, Math.round(Number(columnWidth) || 4)));
  return COL_SPAN_MAP[clamped] || "md:col-span-4";
}

function getFormValue(formData: Record<string, unknown>, key: string): unknown {
  if (formData[key] !== undefined) return formData[key];
  const lower = key.toLowerCase();
  const matchedKey = Object.keys(formData).find((k) => k.toLowerCase() === lower);
  return matchedKey ? formData[matchedKey] : undefined;
}

export default function DynamicFormLayout({
  settings,
  formData,
  onChange,
  isViewMode = false,
  sectionFilter,
  hideAccordion = false,
  sectionGridClass,
  optionsOverrides,
  requiredOverrides,
  extraTabs = [],
  externalContacts,
  onContactAdded,
}: DynamicFormLayoutProps) {
  const { user } = useAuth();
  const userId = Number((user as Record<string, unknown> | null)?.userID ?? (user as Record<string, unknown> | null)?.userId ?? 0);

  const visibleFields = useMemo(
    () =>
      settings
        .filter((s) => s.isVisible && !["section", "tab"].includes((s.controlType || "").toLowerCase()))
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [settings]
  );

  const tabs = useMemo(() => {
    const set = new Set<string>();
    for (const item of visibleFields) {
      if (sectionFilter && !sectionFilter(item.sectionName || "General Information")) continue;
      if (item.tabName && item.tabName.trim()) {
        set.add(item.tabName.trim());
      }
    }
    const base = Array.from(set);
    for (const et of extraTabs) {
      if (et.label && !base.includes(et.label)) {
        base.push(et.label);
      }
    }
    return base;
  }, [visibleFields, sectionFilter, extraTabs]);

  const [activeTab, setActiveTab] = useState<string>("");
  const currentTab = activeTab && tabs.includes(activeTab) ? activeTab : tabs[0] ?? "";
  const { optionsMap, fetchSources } = useDropdownOptions();

  const lookupFields = useMemo(
    () =>
      visibleFields.filter(
        (f) =>
          Boolean(f.lookupSource?.trim()) ||
          (Boolean(f.lookupQuery?.trim()) && !f.lookupQuery?.trim().startsWith("["))
      ),
    [visibleFields]
  );

  // Track values of SearchCriteria parent dependencies so cascading dropdowns auto-reload
  const criteriaDepSignature = useMemo(() => {
    const depKeys = new Set<string>();
    for (const f of lookupFields) {
      for (const dep of extractCriteriaDependencies(f.searchCriteria)) {
        depKeys.add(dep);
      }
    }
    return Array.from(depKeys)
      .sort()
      .map((k) => `${k}=${String(getFormValue(formData, k) ?? "")}`)
      .join("|");
  }, [lookupFields, formData]);

  useEffect(() => {
    if (lookupFields.length === 0) return;
    void fetchSources(lookupFields, formData, userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookupFields, criteriaDepSignature, userId]);

  const groupedSections = useMemo(() => {
    const tabFiltered =
      tabs.length > 0
        ? visibleFields.filter((f) => (f.tabName?.trim() || tabs[0]) === currentTab)
        : visibleFields;

    const map = new Map<string, ControlSettingItem[]>();
    for (const item of tabFiltered) {
      const sec = item.sectionName || "General Information";
      if (sectionFilter && !sectionFilter(sec)) continue;
      const list = map.get(sec) || [];
      list.push(item);
      map.set(sec, list);
    }
    return Array.from(map.entries());
  }, [visibleFields, tabs, currentTab, sectionFilter]);

  const renderFieldGrid = (fields: ControlSettingItem[]) =>
    fields.map((field) => {
      const baseRequired =
        field.isMandatory || evaluateMandatoryCondition(field.mandatoryCondition, formData);
      const isRequired =
        requiredOverrides && Object.prototype.hasOwnProperty.call(requiredOverrides, field.fieldName)
          ? requiredOverrides[field.fieldName]
          : baseRequired;
      const overrideOpts = optionsOverrides?.[field.fieldName];
      const fieldKey = field.fieldName;
      const sourceKey = field.lookupSource?.trim() ?? "";
      const dynamicOpts = optionsMap[fieldKey] ?? (sourceKey ? optionsMap[sourceKey] : undefined);
      const hasLookup =
        Boolean(sourceKey) ||
        Boolean(field.lookupQuery?.trim()) ||
        Boolean(field.lookupOptions?.trim()) ||
        Boolean(field.lookupValuesJson?.trim()) ||
        Boolean(overrideOpts?.length);
      const baseType = mapControlType(field.controlType, field.dataType);
      const resolvedType =
        hasLookup && (baseType === "text" || baseType === "number") ? "select" : baseType;
      const lowerFieldName = field.fieldName.toLowerCase();
      if (lowerFieldName === "contactpersonname" || lowerFieldName === "architectname") {
        const hasDistributorKey = Object.keys(formData).some(
          (k) => k.toLowerCase() === "distributoraccountmasterid"
        );
        const targetAccountId =
          lowerFieldName === "architectname" && hasDistributorKey
            ? Number(getFormValue(formData, "distributorAccountMasterId") ?? 0)
            : Number(getFormValue(formData, "accountMasterId") ?? 0);
        const valStr = String(getFormValue(formData, field.fieldName) ?? field.defaultValue ?? "");
        return (
          <div
            key={field.controlSettingMasterId || field.controlSettingClientId || field.fieldName}
            className={getGridColClass(field.columnWidth)}
          >
            <div className="flex flex-col gap-1 w-full">
              <label className="text-[12px] font-semibold text-gray-700 dark:text-slate-300 flex items-center gap-1">
                <span>{field.fieldCaption || field.fieldName}</span>
                {isRequired && <span className="text-red-500">*</span>}
              </label>
              <CreatableContactSelect
                accountMasterId={targetAccountId}
                value={valStr}
                disabled={isViewMode || !field.isEditable}
                placeholder={`Select or enter ${field.fieldCaption || field.fieldName}`}
                userId={userId}
                externalContacts={lowerFieldName === "contactpersonname" ? externalContacts : undefined}
                onContactAdded={onContactAdded}
                onSelectContact={(name, contact) => {
                  onChange(field.fieldName, name);
                  if (lowerFieldName === "contactpersonname") {
                    if (contact?.phone) onChange("contactPersonPhoneNo", contact.phone);
                    if (contact?.email) onChange("contactPersonEmail", contact.email);
                  }
                }}
              />
            </div>
          </div>
        );
      }

      return (
        <div
          key={field.controlSettingMasterId || field.controlSettingClientId || field.fieldName}
          className={getGridColClass(field.columnWidth)}
        >
          <DynamicFormField
            field={{
              name: field.fieldName,
              label: field.fieldCaption || field.fieldName,
              type: resolvedType,
              required: isRequired,
              maxLength: field.maxLength && field.maxLength > 0 ? Number(field.maxLength) : undefined,
              placeholder: resolvedType === "select"
                ? `Select ${field.fieldCaption || field.fieldName}`
                : `Enter ${field.fieldCaption || field.fieldName}`,
              options: overrideOpts
                ? overrideOpts
                : dynamicOpts && dynamicOpts.length > 0
                  ? dynamicOpts
                  : parseStaticDropdownOptions(field),
            }}
            value={getFormValue(formData, field.fieldName) ?? field.defaultValue ?? ""}
            disabled={isViewMode || !field.isEditable}
            onChange={onChange}
          />
        </div>
      );
    });

  const activeExtraTab = extraTabs.find((t) => t.label === currentTab);

  return (
    <div className="space-y-2">
      {tabs.length > 1 && (
        <div className="border-b border-primary/80 dark:border-sky-500/70">
          <div className="-mb-px px-3 sm:px-4 pt-1 flex flex-nowrap sm:flex-wrap items-end gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const isActive = currentTab === tab;
              const extra = extraTabs.find((t) => t.label === tab);
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative shrink-0 whitespace-nowrap px-3 sm:px-4 py-2 text-xs rounded-t-xl inline-flex items-center gap-1.5 transition ${isActive
                    ? "bg-white dark:bg-slate-900 text-gray-900 dark:text-white font-bold border-t border-l border-r border-primary/80 dark:border-sky-500/70 pb-[9px] z-10"
                    : "bg-transparent text-gray-600 dark:text-slate-300 font-semibold border-t border-l border-r border-transparent hover:text-primary"
                    }`}
                >
                {isActive && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[10px] bottom-0 w-[10px] h-[10px] rounded-br-[10px] border-b border-r border-primary/80 dark:border-sky-500/70 shadow-[3px_3px_0_0_#ffffff] dark:shadow-[3px_3px_0_0_#0f172a]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-[10px] bottom-0 w-[10px] h-[10px] rounded-bl-[10px] border-b border-l border-primary/80 dark:border-sky-500/70 shadow-[-3px_3px_0_0_#ffffff] dark:shadow-[-3px_3px_0_0_#0f172a]"
                    />
                  </>
                )}
                <span>{tab}</span>
                {extra?.badge !== undefined && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-primary/10 text-primary font-semibold">
                    {extra.badge}
                  </span>
                )}
              </button>
            );
          })}
          </div>
        </div>
      )}

      {activeExtraTab ? (
        activeExtraTab.content
      ) : hideAccordion ? (
        <div className="space-y-2">
          {groupedSections.map(([sectionName, fields]) => (
            <div key={sectionName} className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {renderFieldGrid(fields)}
            </div>
          ))}
        </div>
      ) : (
        <div className={sectionGridClass || "space-y-2"}>
          {groupedSections.map(([sectionName, fields], idx) => (
            <FormAccordionSection key={sectionName} title={sectionName} defaultOpen={idx < 4}>
              {renderFieldGrid(fields)}
            </FormAccordionSection>
          ))}
        </div>
      )}
    </div>
  );
}
