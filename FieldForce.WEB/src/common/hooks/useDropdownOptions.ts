import { useState, useEffect, useCallback, useRef } from "react";
import { apiRequest } from "../../api/httpClient";
import { API_CONFIG, API_ENDPOINTS } from "../config/api.config";
import type { ControlSettingItem } from "../../modules/settings/usecontrolsettings/types/ControlSetting.types";

export interface SelectOption {
  label: string;
  value: string;
  isDefault?: boolean;
  raw?: Record<string, unknown>;
}

export type DropdownOption = SelectOption;

export interface DropdownFetchParams {
  source?: string | null;
  lookupQuery?: string | null;
  lookupValuesJson?: string | null;
  lookupOptions?: string | null;
  searchCriteria?: string | null;
  formData?: Record<string, unknown>;
  userId?: number;
  searchString?: string;
}

const lookupCache = new Map<string, SelectOption[]>();

function unwrapArray(res: unknown): Record<string, unknown>[] {
  if (Array.isArray(res)) return res as Record<string, unknown>[];
  if (res && typeof res === "object" && "data" in res) {
    const data = (res as { data?: unknown }).data;
    if (Array.isArray(data)) return data as Record<string, unknown>[];
  }
  return [];
}

function getFormValueCaseInsensitive(
  formData: Record<string, unknown> | undefined,
  key: string
): unknown {
  if (!formData) return undefined;
  if (formData[key] !== undefined) return formData[key];
  const lower = key.toLowerCase();
  const match = Object.keys(formData).find((k) => k.toLowerCase() === lower);
  return match ? formData[match] : undefined;
}

export function extractCriteriaDependencies(searchCriteria?: string | null): string[] {
  if (!searchCriteria) return [];
  const matches = searchCriteria.match(/\{([^}]+)\}/g);
  if (!matches) return [];
  return Array.from(new Set(matches.map((m) => m.slice(1, -1).trim()).filter(Boolean)));
}

export function areCriteriaParametersSatisfied(
  searchCriteria?: string | null,
  formData?: Record<string, unknown>
): boolean {
  const deps = extractCriteriaDependencies(searchCriteria);
  if (deps.length === 0) return true;
  return deps.every((dep) => {
    const val = getFormValueCaseInsensitive(formData, dep);
    return val !== undefined && val !== null && String(val).trim() !== "" && Number(val) !== 0;
  });
}

export function resolveSearchCriteriaParameters(
  searchCriteria?: string | null,
  formData?: Record<string, unknown>
): Record<string, string> {
  const resolved: Record<string, string> = {};
  if (!searchCriteria) return resolved;

  // Replace {Param} placeholders and parse key=value pairs separated by & or ,
  const replaced = searchCriteria.replace(/\{([^}]+)\}/g, (_m, key: string) => {
    const val = getFormValueCaseInsensitive(formData, key.trim());
    return val !== undefined && val !== null ? String(val) : "";
  });

  for (const part of replaced.split(/[&,;]+/)) {
    const eqIdx = part.indexOf("=");
    if (eqIdx > 0) {
      const k = part.slice(0, eqIdx).trim();
      const v = part.slice(eqIdx + 1).trim();
      if (k) resolved[k] = v;
    }
  }
  return resolved;
}

export function parseStaticDropdownOptions(params: {
  lookupValuesJson?: string | null;
  lookupQuery?: string | null;
  lookupOptions?: string | null;
}): SelectOption[] {
  const jsonSource =
    params.lookupValuesJson ||
    (params.lookupQuery && params.lookupQuery.trim().startsWith("[") ? params.lookupQuery : "");

  if (jsonSource) {
    try {
      const parsed = JSON.parse(jsonSource) as Array<{
        value?: unknown;
        label?: unknown;
        isDefault?: unknown;
      }>;
      if (Array.isArray(parsed)) {
        return parsed.map((p) => ({
          value: String(p.value ?? ""),
          label: String(p.label ?? p.value ?? ""),
          isDefault: Boolean(p.isDefault),
        }));
      }
    } catch {
      // ignore invalid JSON
    }
  }

  if (params.lookupOptions) {
    return params.lookupOptions
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((opt) => ({ value: opt, label: opt }));
  }

  return [];
}

function mapGenericRows(rows: Record<string, unknown>[]): SelectOption[] {
  return rows
    .map((r) => {
      const idKey =
        Object.keys(r).find((k) => k.toLowerCase() === "value") ||
        Object.keys(r).find((k) => k.toLowerCase().endsWith("id")) ||
        "id";
      const nameKey =
        Object.keys(r).find((k) => k.toLowerCase() === "label") ||
        Object.keys(r).find((k) => k.toLowerCase().endsWith("name")) ||
        Object.keys(r).find((k) => k.toLowerCase().endsWith("value")) ||
        "name";
      return {
        value: String(r[idKey] ?? ""),
        label: String(r[nameKey] ?? r[idKey] ?? ""),
        raw: r,
      };
    })
    .filter((o) => o.value !== "" || o.label !== "");
}

export function getNormalizedSource(source: string): string {
  const clean = (source || "").trim();
  const lower = clean.toLowerCase();
  if (lower === "countryoptions" || lower === "countrymaster") return "Country";
  if (lower === "stateoptions" || lower === "statemaster") return "State";
  if (lower === "cityoptions" || lower === "citymaster") return "City";
  if (lower === "zoneoptions" || lower === "zonemaster") return "Zone";
  if (lower === "companyoptions" || lower === "companymaster") return "Company";
  if (lower === "branchoptions" || lower === "branchmaster") return "Branch";
  if (lower === "divisionoptions" || lower === "divisionmaster") return "Division";
  if (lower === "categoryoptions" || lower === "categorymaster") return "Category";
  if (lower === "useroptions" || lower === "usermaster") return "Users";
  if (lower === "userroleoptions" || lower === "userrole") return "UserRole";
  if (lower === "productoptions" || lower === "productmaster") return "Product";
  if (lower === "productgroupoptions" || lower === "productgroupmaster") return "ProductGroup";
  if (lower === "expensetypeoptions" || lower === "expensetype") return "ExpenseType";
  if (lower === "vehicletypeoptions" || lower === "vehicletype") return "VehicleType";
  if (lower === "departmentoptions" || lower === "department") return "Department";
  if (lower === "designationoptions" || lower === "designation") return "Designation";
  if (lower === "accountoptions" || lower === "accountmaster" || lower === "partydealer") return "PartyDealer";
  return clean;
}

export function getDownstreamDependents(
  changedFields: string | string[],
  settings: ControlSettingItem[]
): ControlSettingItem[] {
  if (!settings || settings.length === 0) return [];
  const rawList = Array.isArray(changedFields) ? changedFields : [changedFields];
  const queue = rawList.filter(Boolean).map((f) => String(f).trim().toLowerCase());
  if (queue.length === 0) return [];

  const result: ControlSettingItem[] = [];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    const variants = new Set<string>([
      current,
      current.replace(/masterid$/i, ""),
      current.replace(/id$/i, ""),
      current.endsWith("masterid") ? current : `${current}masterid`,
      current.endsWith("id") ? current : `${current}id`,
    ]);

    for (const s of settings) {
      const crit = (s.searchCriteria || "").trim().toLowerCase();
      if (!crit) continue;
      const isMatch = Array.from(variants).some((v) => crit.includes(`{${v}}`));
      if (isMatch) {
        const fLower = (s.fieldName || "").toLowerCase();
        if (!result.some((r) => (r.fieldName || "").toLowerCase() === fLower)) {
          result.push(s);
          if (fLower) queue.push(fLower);
        }
      }
    }
  }

  return result;
}

export async function fetchDropdownSourceOptions(
  params: DropdownFetchParams
): Promise<SelectOption[]> {
  const source = getNormalizedSource(params.source || "");
  const userId = params.userId ?? 0;

  // 1. Static JSON / LookupOptions check
  const staticOpts = parseStaticDropdownOptions(params);
  if (staticOpts.length > 0 && !source) {
    return staticOpts;
  }

  // 2. Cascading criteria check
  if (params.searchCriteria && !areCriteriaParametersSatisfied(params.searchCriteria, params.formData)) {
    return [];
  }
  const criteriaParams = resolveSearchCriteriaParameters(params.searchCriteria, params.formData);
  const criteriaKey = Object.entries(criteriaParams)
    .map(([k, v]) => `${k}=${v}`)
    .join("&");

  // 3. SQL LookupQuery execution (if provided and not JSON)
  const rawQuery = (params.lookupQuery || "").trim();
  if (rawQuery && !rawQuery.startsWith("[")) {
    const queryCacheKey = `sql:${rawQuery}:${criteriaKey}:${userId}`;
    if (lookupCache.has(queryCacheKey)) return lookupCache.get(queryCacheKey)!;
    try {
      let resolvedSql = rawQuery;
      for (const [k, v] of Object.entries(criteriaParams)) {
        resolvedSql = resolvedSql.replace(new RegExp(`\\{${k}\\}`, "gi"), v);
      }
      const res = await apiRequest<unknown>(API_ENDPOINTS.FORMULA_LOOKUP_QUERY, {
        method: "POST",
        body: { query: resolvedSql, userId },
      });
      const items = mapGenericRows(unwrapArray(res));
      lookupCache.set(queryCacheKey, items);
      return items;
    } catch {
      return [];
    }
  }

  if (!source) return staticOpts;

  const cacheKey = `${source.toLowerCase()}:${userId}:${criteriaKey}`;
  if (lookupCache.has(cacheKey)) return lookupCache.get(cacheKey)!;

  const lower = source.toLowerCase().replace(/master$/i, "");
  let items: SelectOption[] = [];

  try {
    if (lower === "city") {
      const stateId = Number(criteriaParams.stateId ?? criteriaParams.StateId ?? 0);
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_CITY_LIST, {
          method: "POST",
          body: { stateId },
        })
      );
      items = list.map((r) => ({
        value: String(r.cityId ?? r.cityID ?? ""),
        label: String(r.cityName ?? ""),
        raw: r,
      }));
    } else if (lower === "country") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_COUNTRY_LIST, {
          method: "POST",
          body: { countryId: 0 },
        })
      );
      items = list.map((r) => ({
        value: String(r.countryId ?? r.countryID ?? ""),
        label: String(r.countryName ?? ""),
        raw: r,
      }));
    } else if (lower === "state") {
      const countryId = Number(criteriaParams.countryId ?? criteriaParams.CountryId ?? 0);
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_STATE_LIST, {
          method: "POST",
          body: { countryId },
        })
      );
      items = list.map((r) => ({
        value: String(r.stateId ?? r.stateID ?? ""),
        label: String(r.stateName ?? ""),
        raw: r,
      }));
    } else if (lower === "zone") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_ZONE_LIST, {
          method: "POST",
          body: { zoneId: 0 },
        })
      );
      items = list.map((r) => ({
        value: String(r.zoneId ?? r.zoneID ?? ""),
        label: String(r.zoneName ?? ""),
        raw: r,
      }));
    } else if (lower === "users" || lower === "user") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_USER_LIST, {
          method: "POST",
          body: { userId },
        })
      );
      items = list.map((r) => ({
        value: String(r.userId ?? ""),
        label: String(r.userName ?? ""),
        raw: r,
      }));
    } else if (lower === "category") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_CATEGORY_LIST, {
          method: "POST",
          body: { categoryMasterId: 0, applicableFormName: "" },
        })
      );
      items = list.map((r) => ({
        value: String(r.categoryMasterId ?? ""),
        label: String(r.categoryName ?? ""),
        raw: r,
      }));
    } else if (lower === "partydealer" || lower === "account") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.PARTY_DEALER_LIST, {
          method: "POST",
          body: { userId },
        })
      );
      items = list.map((r) => ({
        value: String(r.accountMasterId ?? ""),
        label: String(r.accountName ?? ""),
        raw: r,
      }));
    } else if (lower === "company") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_COMPANY_LIST, {
          method: "POST",
          body: { companyMasterId: 0, userId, parameterString: "" },
        })
      );
      items = list.map((r) => ({
        value: String(r.companyMasterId ?? ""),
        label: String(r.companyName ?? ""),
        raw: r,
      }));
    } else if (lower === "branch") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_BRANCH_LIST, {
          method: "POST",
          body: { branchMasterId: 0, userId, parameterString: "" },
        })
      );
      items = list.map((r) => ({
        value: String(r.branchMasterId ?? ""),
        label: String(r.branchName ?? ""),
        raw: r,
      }));
    } else if (lower === "division") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_DIVISION_LIST, {
          method: "POST",
          body: { divisionMasterId: 0, userId, parameterString: "" },
        })
      );
      items = list.map((r) => ({
        value: String(r.divisionMasterId ?? ""),
        label: String(r.divisionName ?? ""),
        raw: r,
      }));
    } else if (lower === "leavetype") {
      const list = unwrapArray(
        await apiRequest<unknown>(API_ENDPOINTS.LEAVE_TYPE_GET, {
          method: "POST",
          body: { userId },
        })
      );
      items = list.map((r) => ({
        value: String(r.ddmLeaveTypeId ?? r.categoryMasterId ?? r.keyId ?? r.id ?? ""),
        label: String(r.leaveTypeName ?? r.categoryName ?? r.keyName ?? r.name ?? ""),
        raw: r,
      }));
    } else if (
      [
        "department",
        "designation",
        "vehicletype",
        "expensetype",
        "product",
        "productgroup",
        "userrole",
        "usercategorygrade",
        "controlmode",
        "citycategory",
      ].includes(lower)
    ) {
      const list = unwrapArray(await apiRequest<unknown>(`${API_CONFIG.apiPrefix}/${lower}/get`));
      items = mapGenericRows(list);
    } else if (lower === "unit" || lower === "altunit") {
      const list = unwrapArray(await apiRequest<unknown>(`${API_CONFIG.apiPrefix}/product/get`));
      const fieldKey = lower === "unit" ? "unit" : "altUnit";
      const defaults = ["BOX", "PCS", "SQMT", "SQFT", "NOS", "KG", "LTR", "MTR", "SET", "PKT"];
      const seen = new Set<string>();
      const collected: SelectOption[] = [];
      for (const r of list) {
        const val = String(r[fieldKey] ?? "").trim();
        if (val && !seen.has(val)) {
          seen.add(val);
          collected.push({ value: val, label: val, raw: r });
        }
      }
      for (const d of defaults) {
        if (!seen.has(d)) {
          seen.add(d);
          collected.push({ value: d, label: d });
        }
      }
      items = collected;
    } else {
      const list = unwrapArray(
        await apiRequest<unknown>(
          `${API_ENDPOINTS.DROPDOWN_MASTER_DETAILS_GET}?dropdownName=${encodeURIComponent(source)}&parameterString=`
        )
      );
      items = list.map((r) => ({
        value: String(r.dropdownMasterDetailsId ?? r.dropdownKeyId ?? ""),
        label: String(r.dropdownValue ?? ""),
        raw: r,
      }));
    }
  } catch {
    items = [];
  }

  lookupCache.set(cacheKey, items);
  return items;
}

export function clearDropdownOptionsCache(sourcePrefix?: string): void {
  if (!sourcePrefix) {
    lookupCache.clear();
    return;
  }
  const lower = sourcePrefix.toLowerCase();
  for (const key of lookupCache.keys()) {
    if (key.startsWith(lower)) {
      lookupCache.delete(key);
    }
  }
}

export function useDropdownOptions(...args: unknown[]) {
  const endpoint = typeof args[0] === "string" ? args[0] : undefined;
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [optionsMap, setOptionsMap] = useState<Record<string, SelectOption[]>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    if (!endpoint) return;
    setLoading(true);
    try {
      const res = await apiRequest<unknown>(endpoint);
      const mapped = mapGenericRows(unwrapArray(res)).map((r) => ({
        ...r,
        isDefault: Boolean(r.raw?.isDefault),
      }));
      setOptions(mapped);
    } catch {
      setOptions([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  const fetchFieldOptions = useCallback(
    async (field: ControlSettingItem, formData?: Record<string, unknown>, userId = 0) => {
      const source = (field.lookupSource || "").trim();
      const cacheId = field.fieldName || source;
      if (!cacheId) return [];

      const criteriaParams = resolveSearchCriteriaParameters(field.searchCriteria, formData);
      const criteriaKey = Object.entries(criteriaParams)
        .map(([k, v]) => `${k}=${v}`)
        .join("&");
      const reqKey = `${cacheId}:${source}:${criteriaKey}`;

      if (inFlightRef.current.has(reqKey)) return optionsMap[cacheId] ?? [];
      inFlightRef.current.add(reqKey);
      setLoadingMap((prev) => ({ ...prev, [cacheId]: true }));

      try {
        const items = await fetchDropdownSourceOptions({
          source,
          lookupQuery: field.lookupQuery,
          lookupValuesJson: field.lookupValuesJson,
          lookupOptions: field.lookupOptions,
          searchCriteria: field.searchCriteria,
          formData,
          userId,
        });
        setOptionsMap((prev) => ({
          ...prev,
          [cacheId]: items,
          ...(source ? { [source]: items } : {}),
        }));
        return items;
      } finally {
        inFlightRef.current.delete(reqKey);
        setLoadingMap((prev) => ({ ...prev, [cacheId]: false }));
      }
    },
    [optionsMap]
  );

  const fetchSources = useCallback(
    async (
      itemsInput: (string | ControlSettingItem)[],
      formData?: Record<string, unknown>,
      userId = 0
    ): Promise<Record<string, SelectOption[]>> => {
      const results: Record<string, SelectOption[]> = {};
      await Promise.all(
        itemsInput.map(async (entry) => {
          if (typeof entry === "string") {
            const src = entry.trim();
            if (!src) return;
            const items = await fetchDropdownSourceOptions({ source: src, formData, userId });
            setOptionsMap((prev) => ({ ...prev, [src]: items }));
            results[src] = items;
          } else {
            const items = await fetchFieldOptions(entry, formData, userId);
            if (entry.fieldName) results[entry.fieldName] = items;
            if (entry.lookupSource?.trim()) results[entry.lookupSource.trim()] = items;
          }
        })
      );
      return results;
    },
    [fetchFieldOptions]
  );

  const resolve = useCallback(
    (sourceOrField: string, fieldOrOpts?: unknown, _extra?: unknown): SelectOption[] => {
      const field =
        fieldOrOpts && typeof fieldOrOpts === "object" && "fieldName" in fieldOrOpts
          ? (fieldOrOpts as ControlSettingItem)
          : undefined;
      if (field?.fieldName && optionsMap[field.fieldName]) {
        return optionsMap[field.fieldName];
      }
      if (sourceOrField && optionsMap[sourceOrField]) {
        return optionsMap[sourceOrField];
      }
      if (field) {
        const staticOpts = parseStaticDropdownOptions(field);
        if (staticOpts.length > 0) return staticOpts;
      }
      return options;
    },
    [optionsMap, options]
  );

  useEffect(() => {
    void load();
  }, [load]);

  return {
    options,
    optionsMap,
    loadingMap,
    fetchFieldOptions,
    fetchSources,
    resolve,
    loading,
    reload: load,
  };
}

export default useDropdownOptions;
