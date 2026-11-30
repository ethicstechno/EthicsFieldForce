import { useEffect, useMemo, useState } from "react";
import type { ControlSettingItem } from "../../../modules/settings/usecontrolsettings/types/ControlSetting.types";
import DynamicFormField, { type FieldDefinition } from "./DynamicFormField";
import FormAccordionSection from "./FormAccordionSection";
import { evaluateMandatoryCondition } from "../../utils/udfValidationUtils";
import { useAuth } from "../../hooks/useAuth";
import { apiRequest } from "../../../api/httpClient";
import { API_CONFIG } from "../../config/api.config";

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
}

function mapControlType(controlType: string): FieldDefinition["type"] {
  const lower = (controlType || "").trim().toLowerCase();
  if (lower === "checkbox" || lower === "boolean") return "checkbox";
  if (lower === "switch" || lower === "toggle") return "toggle";
  if (lower === "number" || lower === "numeric" || lower === "decimal" || lower === "integer") return "number";
  if (lower === "textarea" || lower === "multiline") return "textarea";
  if (lower === "date") return "date";
  if (lower === "datetime") return "datetime";
  if (lower === "time") return "time";
  if (lower === "dropdown" || lower === "select") return "select";
  if (lower === "multipledropdown" || lower === "multiselect") return "multiselect";
  if (lower === "radio") return "radio";
  if (lower === "phoneinput" || lower === "phone" || lower === "tel") return "phone";
  if (lower === "email") return "email";
  if (lower === "password") return "password";
  if (lower === "fileupload" || lower === "file" || lower === "image") return "file";
  if (lower === "button") return "button";
  return "text";
}

type OptionItem = { label: string; value: string | number };
const lookupCache = new Map<string, OptionItem[]>();

function unwrapArray(res: unknown): Record<string, unknown>[] {
  if (Array.isArray(res)) return res as Record<string, unknown>[];
  if (res && typeof res === "object" && "data" in res && Array.isArray((res as { data?: unknown }).data)) {
    return (res as { data: Record<string, unknown>[] }).data;
  }
  return [];
}

async function fetchLookupOptions(source: string, userId = 0): Promise<OptionItem[]> {
  const key = source.trim();
  if (!key) return [];
  const cacheKey = `${key}:${userId}`;
  if (lookupCache.has(cacheKey)) return lookupCache.get(cacheKey)!;

  const lower = key.toLowerCase();
  let items: OptionItem[] = [];
  try {
    if (lower === "city") {
      const list = unwrapArray(await apiRequest<unknown>("/api/UserProfile/GetCityList", { method: "POST", body: { stateId: 0 } }));
      items = list.map((r) => ({ value: Number(r.cityId ?? r.cityID ?? 0), label: String(r.cityName ?? "") }));
    } else if (lower === "country") {
      const list = unwrapArray(await apiRequest<unknown>("/api/UserProfile/GetCountryList", { method: "POST", body: { countryId: 0 } }));
      items = list.map((r) => ({ value: Number(r.countryId ?? r.countryID ?? 0), label: String(r.countryName ?? "") }));
    } else if (lower === "state") {
      const list = unwrapArray(await apiRequest<unknown>("/api/UserProfile/GetStateList", { method: "POST", body: { countryId: 0 } }));
      items = list.map((r) => ({ value: Number(r.stateId ?? r.stateID ?? 0), label: String(r.stateName ?? "") }));
    } else if (lower === "zone") {
      const list = unwrapArray(await apiRequest<unknown>("/api/UserProfile/GetZoneList", { method: "POST", body: { zoneId: 0 } }));
      items = list.map((r) => ({ value: Number(r.zoneId ?? r.zoneID ?? 0), label: String(r.zoneName ?? "") }));
    } else if (lower === "users") {
      const list = unwrapArray(await apiRequest<unknown>("/api/UserProfile/GetUserList", { method: "POST", body: { userId } }));
      items = list.map((r) => ({ value: Number(r.userId ?? 0), label: String(r.userName ?? "") }));
    } else if (lower === "category") {
      const list = unwrapArray(await apiRequest<unknown>("/api/CategoryMaster/GetCategoryMasterList", { method: "POST", body: { categoryMasterId: 0, applicableFormName: "" } }));
      items = list.map((r) => ({ value: Number(r.categoryMasterId ?? 0), label: String(r.categoryName ?? "") }));
    } else if (lower === "partydealer") {
      const list = unwrapArray(await apiRequest<unknown>("/api/AccountMaster/GetPartyDealerList", { method: "POST", body: { userId } }));
      items = list.map((r) => ({ value: Number(r.accountMasterId ?? 0), label: String(r.accountName ?? "") }));
    } else if (lower === "company") {
      const list = unwrapArray(await apiRequest<unknown>("/api/CompanyMaster/CompanyMasterGet", { method: "POST", body: { companyMasterId: 0, userId, parameterString: "" } }));
      items = list.map((r) => ({ value: Number(r.companyMasterId ?? 0), label: String(r.companyName ?? "") }));
    } else if (lower === "branch") {
      const list = unwrapArray(await apiRequest<unknown>("/api/BranchMaster/BranchMasterGet", { method: "POST", body: { branchMasterId: 0, userId, parameterString: "" } }));
      items = list.map((r) => ({ value: Number(r.branchMasterId ?? 0), label: String(r.branchName ?? "") }));
    } else if (lower === "division") {
      const list = unwrapArray(await apiRequest<unknown>("/api/DivisionMaster/DivisionMasterGet", { method: "POST", body: { divisionMasterId: 0, userId, parameterString: "" } }));
      items = list.map((r) => ({ value: Number(r.divisionMasterId ?? 0), label: String(r.divisionName ?? "") }));
    } else if (lower === "leavetype") {
      const list = unwrapArray(await apiRequest<unknown>("/api/Attendance/LeaveTypeGet", { method: "POST", body: { userId } }));
      items = list.map((r) => ({
        value: Number(r.ddmLeaveTypeId ?? r.categoryMasterId ?? r.keyId ?? r.id ?? 0),
        label: String(r.leaveTypeName ?? r.categoryName ?? r.keyName ?? r.name ?? ""),
      }));
    } else if (["department", "designation", "vehicletype", "expensetype", "productgroup", "userrole", "usercategorygrade"].includes(lower)) {
      const list = unwrapArray(await apiRequest<unknown>(`${API_CONFIG.apiPrefix}/${key}/get`));
      items = list.map((r) => {
        const idKey = Object.keys(r).find((k) => k.toLowerCase().endsWith("id")) || "id";
        const nameKey = Object.keys(r).find((k) => k.toLowerCase().endsWith("name")) || "name";
        return { value: Number(r[idKey] ?? 0), label: String(r[nameKey] ?? "") };
      });
    } else {
      const list = unwrapArray(await apiRequest<unknown>(`${API_CONFIG.apiPrefix}/dropdownmasterdetails/get?dropdownName=${encodeURIComponent(key)}&parameterString=`));
      items = list.map((r) => ({
        value: Number(r.dropdownMasterDetailsId ?? r.dropdownKeyId ?? 0) || String(r.dropdownKeyId ?? ""),
        label: String(r.dropdownValue ?? ""),
      }));
    }
  } catch {
    items = [];
  }
  lookupCache.set(cacheKey, items);
  return items;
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

function parseFieldOptions(field: ControlSettingItem): { label: string; value: string | number }[] {
  const jsonSource =
    field.lookupValuesJson ||
    (field.lookupQuery && field.lookupQuery.trim().startsWith("[") ? field.lookupQuery : "");
  if (jsonSource) {
    try {
      const parsed = JSON.parse(jsonSource) as Array<{ value?: unknown; label?: unknown }>;
      if (Array.isArray(parsed)) {
        return parsed.map((p) => ({
          value: String(p.value ?? ""),
          label: String(p.label ?? p.value ?? ""),
        }));
      }
    } catch {
      // ignore invalid JSON
    }
  }
  if (field.lookupOptions) {
    return field.lookupOptions
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((opt) => ({ value: opt, label: opt }));
  }
  return [];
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
    return Array.from(set);
  }, [visibleFields, sectionFilter]);

  const [activeTab, setActiveTab] = useState<string>("");
  const currentTab = activeTab && tabs.includes(activeTab) ? activeTab : tabs[0] ?? "";
  const [dynamicLookups, setDynamicLookups] = useState<Record<string, OptionItem[]>>({});

  useEffect(() => {
    const sources = Array.from(
      new Set(
        visibleFields
          .map((f) => f.lookupSource?.trim())
          .filter((s): s is string => Boolean(s))
      )
    );
    sources.forEach((src) => {
      if (dynamicLookups[src]) return;
      void fetchLookupOptions(src, userId).then((opts) => {
        setDynamicLookups((prev) => ({ ...prev, [src]: opts }));
      });
    });
  }, [visibleFields, dynamicLookups, userId]);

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
      return (
        <div
          key={field.controlSettingMasterId || field.controlSettingClientId || field.fieldName}
          className={getGridColClass(field.columnWidth)}
        >
          <DynamicFormField
            field={{
              name: field.fieldName,
              label: field.fieldCaption || field.fieldName,
              type: mapControlType(field.controlType),
              required: isRequired,
              placeholder: `Enter ${field.fieldCaption || field.fieldName}`,
              options: overrideOpts
                ? overrideOpts
                : field.lookupSource && dynamicLookups[field.lookupSource.trim()]?.length
                  ? dynamicLookups[field.lookupSource.trim()]
                  : parseFieldOptions(field),
            }}
            value={getFormValue(formData, field.fieldName) ?? field.defaultValue ?? ""}
            disabled={isViewMode || !field.isEditable}
            onChange={onChange}
          />
        </div>
      );
    });

  return (
    <div className="space-y-4">
      {tabs.length > 1 && (
        <div className="flex flex-wrap gap-1.5 border-b border-line dark:border-slate-800 pb-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                currentTab === tab
                  ? "bg-primary text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-secondary-body dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {hideAccordion ? (
        <div className="space-y-3">
          {groupedSections.map(([sectionName, fields]) => (
            <div key={sectionName} className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {renderFieldGrid(fields)}
            </div>
          ))}
        </div>
      ) : (
        <div className={sectionGridClass || "space-y-4"}>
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
