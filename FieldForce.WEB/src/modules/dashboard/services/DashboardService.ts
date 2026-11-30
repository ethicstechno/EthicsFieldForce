import type { ApiResponse, PagedResult } from "../../../common/types/api.types";
import { httpClient } from "../../../api/httpClient";
import { API_ENDPOINTS } from "../../../common/config/api.config.ts";
import type { MenuMasterItem } from "../types/Dashboard.types.ts";
import type { DashboardComponent, DashboardConfiguration, DashboardComponentFilter } from "../types/DashboardConfig.types.ts";

export interface DashboardConfigurationDetail {
  configuration: DashboardConfiguration;
  component: DashboardComponent | null;
  filters: DashboardComponentFilter[];
}

export interface DashboardComponentDeletePayload {
  dashboardComponentId: number;
  userMasterId: number;
  formId: number;
  deletedDeviceId: string;
}

// --- Sidebar Menu -------------------------------------------------------------
export const menuMasterGet = async (
  userRoleId: number = 0,
  clientId: number = 0,
): Promise<ApiResponse<MenuMasterItem[]>> => {
  return await httpClient.get<ApiResponse<MenuMasterItem[]>>(
    `${API_ENDPOINTS.MENU_GET}?userRoleId=${userRoleId}&clientId=${clientId}`,
  );
};

// --- Dynamic Dropdown Search --------------------------------------------------
export const menuMasterSearch = async (
  request: any
): Promise<ApiResponse<PagedResult<MenuMasterItem>>> => {
  return await httpClient.post<ApiResponse<PagedResult<MenuMasterItem>>>(
    API_ENDPOINTS.MENU_MASTER_SEARCH,
    request,
  );
};

// --- Dashboard Layout Cache ---------------------------------------------------
export interface CachedDashboardLayout {
  response: ApiResponse<any>;
  timestamp: number;
  compMap: Record<number, any>;
  apiConfigs: DashboardConfiguration[];
}

const layoutCache = new Map<string, CachedDashboardLayout>();

/**
 * Extracts the primary row array from any dashboard widget API response shape.
 */
export function extractWidgetRows(data: any): any[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.table)) return data.table;
  if (Array.isArray(data.Table)) return data.Table;
  if (Array.isArray(data.tables?.[0])) return data.tables[0];
  if (Array.isArray(data.Tables?.[0])) return data.Tables[0];
  if (typeof data === "object") {
    const arrayKey = Object.keys(data).find((k) => Array.isArray(data[k]));
    if (arrayKey) return data[arrayKey];
  }
  return [];
}

export const clearDashboardLayoutCache = (formId?: number) => {
  if (formId !== undefined) {
    for (const key of layoutCache.keys()) {
      if (key.startsWith(`${formId}_`)) {
        layoutCache.delete(key);
      }
    }
  } else {
    layoutCache.clear();
  }
};

const inFlightLayoutRequests = new Map<string, Promise<ApiResponse<any>>>();

// --- Dashboard Layout ---------------------------------------------------------
export const getDashboardLayout = async (
  pageIndex: number = 1,
  pageSize: number = 0,
  searchString?: string,
  formId?: number,
  userMasterId?: number,
  userRoleId?: number,
  sortBy: string = "",
  sortDirection: string = "ASC",
  filterCriteria: string = "",
  otherCriteria: string = "",
  bypassCache: boolean = false
): Promise<ApiResponse<any>> => {
  const targetFormId = formId || 101;
  const cacheKey = `${targetFormId}_${userMasterId ?? 0}_${userRoleId ?? 0}`;

  if (!bypassCache && !filterCriteria && !otherCriteria && !searchString) {
    const cached = layoutCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < 300000)) {
      return cached.response;
    }
  }

  const inFlightKey = `${cacheKey}_${pageIndex}_${pageSize}_${searchString || ""}_${sortBy}_${sortDirection}_${filterCriteria}_${otherCriteria}`;
  const inFlight = inFlightLayoutRequests.get(inFlightKey);
  if (inFlight) {
    return await inFlight;
  }

  const body = {
    pageIndex,
    pageSize,
    searchString: searchString || null,
    formId: formId ?? null,
    userMasterId: userMasterId || null,
    userRoleId: userRoleId || 0,
    sortBy,
    sortDirection,
    filterCriteria,
    otherCriteria,
  };

  const promise = (async () => {
    try {
      const response = await httpClient.post<ApiResponse<any>>(
        API_ENDPOINTS.DASHBOARD_COMPONENT_LIST,
        body
      );

      if (response && response.code === 200) {
        const rawList = (response.data?.data || []) as any[];
        const seenIds = new Set<number>();
        const apiComponents = rawList.filter((comp: any) => {
          const id = Number(comp.dashboardComponentId ?? comp.DashboardComponentId);
          if (!id || seenIds.has(id)) return false;
          seenIds.add(id);
          return true;
        });

        const compMap: Record<number, any> = {};
        apiComponents.forEach((comp) => {
          const id = comp.dashboardComponentId ?? comp.DashboardComponentId;
          if (id) compMap[id] = comp;
        });

        const apiConfigs: DashboardConfiguration[] = apiComponents.map((comp: any) => ({
          dashboardConfigurationId: comp.dashboardConfigurationId ?? comp.DashboardConfigurationId ?? comp.dashboardComponentId,
          formId: targetFormId,
          dashboardComponentId: comp.dashboardComponentId ?? comp.DashboardComponentId,
          placementRowIndex: comp.placementRowIndex ?? comp.PlacementRowIndex ?? 0,
          placementColumnIndex: comp.placementColumnIndex ?? comp.PlacementColumnIndex ?? 0,
          displayOrder: comp.displayOrder ?? comp.DisplayOrder ?? 0,
          width: comp.width ?? comp.Width ?? 12,
          height: comp.height ?? comp.Height ?? 250,
          isActive: comp.isActive !== false && comp.IsActive !== false,
        }));

        layoutCache.set(cacheKey, {
          response,
          timestamp: Date.now(),
          compMap,
          apiConfigs,
        });
      }

      return response;
    } finally {
      inFlightLayoutRequests.delete(inFlightKey);
    }
  })();

  inFlightLayoutRequests.set(inFlightKey, promise);
  return await promise;
};

const filtersCache = new Map<number, ApiResponse<DashboardComponentFilter[]>>();

export const getDashboardComponentFilters = async (
  dashboardComponentId: number
): Promise<ApiResponse<DashboardComponentFilter[]>> => {
  const cached = filtersCache.get(dashboardComponentId);
  if (cached) {
    return cached;
  }

  const sessionKey = `ec_filters_${dashboardComponentId}`;
  try {
    const stored = sessionStorage.getItem(sessionKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed) {
        filtersCache.set(dashboardComponentId, parsed);
        return parsed;
      }
    }
  } catch { }

  const response = await httpClient.get<ApiResponse<DashboardComponentFilter[]>>(
    `${API_ENDPOINTS.DASHBOARD_COMPONENT_FILTER}/${dashboardComponentId}`
  );

  if (response && response.code === 200) {
    filtersCache.set(dashboardComponentId, response);
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify(response));
    } catch { }
  }
  return response;
};

export const clearDashboardComponentFiltersCache = (dashboardComponentId?: number) => {
  if (dashboardComponentId !== undefined) {
    filtersCache.delete(dashboardComponentId);
    try {
      sessionStorage.removeItem(`ec_filters_${dashboardComponentId}`);
    } catch { }
  } else {
    filtersCache.clear();
    try {
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith("ec_filters_")) {
          sessionStorage.removeItem(key);
        }
      }
    } catch { }
  }
};


export const insertUpdateDashboardComponent = async (
  component: DashboardComponent
): Promise<ApiResponse<number>> => {
  return await httpClient.post<ApiResponse<number>>(
    API_ENDPOINTS.DASHBOARD_COMPONENT_SAVE,
    component
  );
};

export const deleteDashboardComponent = async (
  payload: DashboardComponentDeletePayload
): Promise<ApiResponse<boolean>> => {
  const compId = payload.dashboardComponentId || (payload as any).id || 0;
  return await httpClient.post<ApiResponse<boolean>>(
    API_ENDPOINTS.DASHBOARD_COMPONENT_DELETE,
    {
      id: compId,
      dashboardComponentId: compId,
      userMasterId: payload.userMasterId,
      formId: payload.formId,
      deletedDeviceId: payload.deletedDeviceId,
    }
  );
};

function getStoredUser() {
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const rawUser = localStorage.getItem("ec_user");
      if (rawUser) {
        return JSON.parse(rawUser);
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export function formatFilterCriteriaToJson(filterCriteria: any): string {
  if (!filterCriteria) return "";

  if (typeof filterCriteria === "object" && !Array.isArray(filterCriteria)) {
    return JSON.stringify(filterCriteria);
  }

  if (Array.isArray(filterCriteria)) {
    const obj: Record<string, any> = {};
    filterCriteria.forEach((item) => {
      const k = item.field || item.fieldName || item.key;
      const v = item.value ?? item.val;
      if (k && v !== undefined) {
        obj[k] = v;
      }
    });
    return JSON.stringify(obj);
  }

  if (typeof filterCriteria === "string") {
    const trimmed = filterCriteria.trim();
    if (!trimmed) return "";

    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        const parsed = JSON.parse(trimmed);
        delete parsed["groupBy"];
        delete parsed["GroupBy"];
        delete parsed["groupby"];
        return JSON.stringify(parsed);
      } catch {
        // fallback
      }
    } else if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          const obj: Record<string, any> = {};
          parsed.forEach((item) => {
            const k = item.field || item.fieldName || item.key;
            const v = item.value ?? item.val;
            if (k && v !== undefined && k.toLowerCase() !== "groupby") {
              obj[k] = v;
            }
          });
          return JSON.stringify(obj);
        }
      } catch {
        // fallback
      }
    }

    const parts = trimmed.split(",");
    const obj: Record<string, any> = {};

    parts.forEach((part) => {
      const eqIdx = part.indexOf("=");
      if (eqIdx > 0) {
        const key = part.substring(0, eqIdx).trim();
        let val = part.substring(eqIdx + 1).trim();
        if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
          val = val.substring(1, val.length - 1);
        }
        if (key && key.toLowerCase() !== "groupby") {
          obj[key] = val;
        }
      }
    });

    if (Object.keys(obj).length > 0) {
      return JSON.stringify(obj);
    }
  }

  return "";
}

export function buildCleanDashboardParameters(
  parameters: Record<string, any> = {},
  defaultPageSize = 100
): Record<string, any> {
  const cleanParams = { ...parameters };
  const userObj = getStoredUser();

  const mappings: Record<string, string> = {
    groupby: "groupBy",
    othercritarea: "otherCriteria",
    othercriteria: "otherCriteria",
    drilldowncritarea: "drilldownCritarea",
    drilldowncriteria: "drilldownCritarea",
    formid: "formId",
    usermasterid: "userMasterId",
    userroleid: "userRoleId",
    searchstring: "searchString",
    searchtext: "searchString",
    searchquery: "searchString",
    pageindex: "pageIndex",
    pagesize: "pageSize",
    sortby: "sortBy",
    sortdirection: "sortDirection",
    filtercriteria: "filterCriteria",
    searchcriteria: "searchCriteria",
  };

  Object.keys(cleanParams).forEach((key) => {
    const lowerKey = key.toLowerCase();
    const normalizedKey = lowerKey.replace(/[^a-z0-9]/g, "");
    const targetKey = mappings[lowerKey] || mappings[normalizedKey];
    if (targetKey && targetKey !== key) {
      if (cleanParams[targetKey] === undefined || cleanParams[targetKey] === null || cleanParams[targetKey] === "") {
        cleanParams[targetKey] = cleanParams[key];
      }
      delete cleanParams[key];
    }
  });

  const userMasterId = cleanParams.userMasterId ?? userObj?.userMasterId ?? userObj?.UserMasterId ?? userObj?.userId ?? null;
  const userRoleId = cleanParams.userRoleId ?? userObj?.userRoleId ?? userObj?.UserRoleId ?? userObj?.roleId ?? 0;
  const formId = cleanParams.formId || userObj?.formId || userObj?.FormId || 101;

  const formattedFilterCriteria = formatFilterCriteriaToJson(cleanParams.filterCriteria);

  const body: Record<string, any> = {
    searchString: cleanParams.searchString ?? "",
    pageIndex: Number(cleanParams.pageIndex ?? 1),
    pageSize: Number(cleanParams.pageSize ?? defaultPageSize),
    formId: formId !== null && formId !== undefined && formId !== 0 ? Number(formId) : 101,
    userMasterId: userMasterId !== null && userMasterId !== undefined && userMasterId !== 0 ? Number(userMasterId) : null,
    userRoleId: Number(userRoleId || 0),
    sortBy: cleanParams.sortBy ?? "",
    sortDirection: cleanParams.sortDirection ?? "ASC",
    filterCriteria: formattedFilterCriteria,
    otherCriteria: cleanParams.otherCriteria ?? "",
    searchCriteria: cleanParams.searchCriteria ?? "",
  };

  // Robust groupBy extraction from parameters, filterCriteria string, or filterCriteria JSON
  let finalGroupBy = cleanParams.groupBy || cleanParams.GroupBy || cleanParams.groupby;
  if (!finalGroupBy && cleanParams.filterCriteria && typeof cleanParams.filterCriteria === "string") {
    const matches = Array.from(cleanParams.filterCriteria.matchAll(/groupby\s*=\s*['"]?([^,'"]+)['"]?/gi));
    if (matches.length > 0) {
      finalGroupBy = matches[matches.length - 1][1].trim();
    }
  }
  if (!finalGroupBy && cleanParams.filterCriteria && typeof cleanParams.filterCriteria === "string" && cleanParams.filterCriteria.startsWith("{")) {
    try {
      const parsed = JSON.parse(cleanParams.filterCriteria);
      if (parsed.groupBy || parsed.GroupBy || parsed.groupby) {
        finalGroupBy = parsed.groupBy || parsed.GroupBy || parsed.groupby;
      }
    } catch { }
  }

  if (finalGroupBy) {
    let cleanGrp = String(finalGroupBy).trim();
    if (cleanGrp.startsWith("'") && cleanGrp.endsWith("'")) {
      cleanGrp = cleanGrp.substring(1, cleanGrp.length - 1);
    }
    body.groupBy = cleanGrp;
  }

  if (cleanParams.componentTitle) {
    body.componentTitle = cleanParams.componentTitle;
  }
  if (cleanParams.drilldownCritarea) {
    body.drilldownCritarea = cleanParams.drilldownCritarea;
  }

  return body;
}

// --- Widget Data Cache --------------------------------------------------------
const widgetDataCache = new Map<string, { data: ApiResponse<any>; timestamp: number }>();

export const hasCachedWidgetData = (
  dashboardComponentId: number,
  parameters: Record<string, any> = {},
  drilldownStoreProcedure?: string
): boolean => {
  const cleanParams = buildCleanDashboardParameters(parameters, 100);
  const key = `${dashboardComponentId}_${drilldownStoreProcedure || ""}_${JSON.stringify(cleanParams)}`;
  const entry = widgetDataCache.get(key);
  return !!entry && (Date.now() - entry.timestamp < 300000);
};

export const getCachedWidgetData = (
  dashboardComponentId: number,
  parameters: Record<string, any> = {},
  drilldownStoreProcedure?: string
): ApiResponse<any> | null => {
  const cleanParams = buildCleanDashboardParameters(parameters, 100);
  const key = `${dashboardComponentId}_${drilldownStoreProcedure || ""}_${JSON.stringify(cleanParams)}`;
  const entry = widgetDataCache.get(key);
  if (entry && (Date.now() - entry.timestamp < 300000)) {
    return entry.data;
  }
  return null;
};

const inFlightWidgetRequests = new Map<string, Promise<ApiResponse<any>>>();

export const clearDashboardWidgetDataCache = (dashboardComponentId?: number) => {
  if (dashboardComponentId !== undefined) {
    for (const key of widgetDataCache.keys()) {
      if (key.startsWith(`${dashboardComponentId}_`)) {
        widgetDataCache.delete(key);
      }
    }
    for (const key of inFlightWidgetRequests.keys()) {
      if (key.startsWith(`${dashboardComponentId}_`)) {
        inFlightWidgetRequests.delete(key);
      }
    }
  } else {
    widgetDataCache.clear();
    inFlightWidgetRequests.clear();
  }
};

export const getDashboardWidgetData = async (
  dashboardComponentId: number,
  parameters: Record<string, any> = {},
  drilldownStoreProcedure?: string,
  bypassCache: boolean = false
): Promise<ApiResponse<any>> => {
  const cleanParams = buildCleanDashboardParameters(parameters, 100);
  const cacheKey = `${dashboardComponentId}_${drilldownStoreProcedure || ""}_${JSON.stringify(cleanParams)}`;

  if (!bypassCache) {
    const cached = widgetDataCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < 300000)) {
      return cached.data;
    }
    const inFlight = inFlightWidgetRequests.get(cacheKey);
    if (inFlight) {
      return await inFlight;
    }
  }

  const promise = (async () => {
    try {
      const response = await httpClient.post<ApiResponse<any>>(
        API_ENDPOINTS.DASHBOARD_WIDGET_DATA,
        {
          dashboardComponentId,
          drilldownStoreProcedure: drilldownStoreProcedure || undefined,
          parameters: cleanParams
        }
      );

      if (response && response.code === 200) {
        widgetDataCache.set(cacheKey, { data: response, timestamp: Date.now() });
      }

      return response;
    } finally {
      inFlightWidgetRequests.delete(cacheKey);
    }
  })();

  if (!bypassCache) {
    inFlightWidgetRequests.set(cacheKey, promise);
  }

  return await promise;
};

function findParamValueForPlaceholder(params: Record<string, any>, placeholder: string): { keyMatched: string; value: any } | null {
  const normPlaceholder = placeholder.toLowerCase().replace(/[^a-z0-9]/g, "");

  // 1. Exact match
  if (params[placeholder] !== undefined) {
    return { keyMatched: placeholder, value: params[placeholder] };
  }

  // 2. Case-insensitive match
  const ciKey = Object.keys(params).find(k => k.toLowerCase() === placeholder.toLowerCase());
  if (ciKey !== undefined) {
    return { keyMatched: ciKey, value: params[ciKey] };
  }

  // 3. Normalized match
  const normKey = Object.keys(params).find(k => k.toLowerCase().replace(/[^a-z0-9]/g, "") === normPlaceholder);
  if (normKey !== undefined) {
    return { keyMatched: normKey, value: params[normKey] };
  }

  // Helper to collapse consecutive duplicate letters (e.g. "statte" -> "state")
  const collapseRepeats = (s: string) => s.replace(/(.)\1+/g, "$1");
  const collapsedPlaceholder = collapseRepeats(normPlaceholder);

  // 4. Collapsed duplicate letter match
  const collapsedKey = Object.keys(params).find(k => {
    const kNorm = k.toLowerCase().replace(/[^a-z0-9]/g, "");
    return collapseRepeats(kNorm) === collapsedPlaceholder;
  });
  if (collapsedKey !== undefined) {
    return { keyMatched: collapsedKey, value: params[collapsedKey] };
  }

  // 5. Loose match (substring)
  const looseKey = Object.keys(params).find(k => {
    const kNorm = k.toLowerCase().replace(/[^a-z0-9]/g, "");
    return normPlaceholder.includes(kNorm) || kNorm.includes(normPlaceholder);
  });
  if (looseKey !== undefined) {
    return { keyMatched: looseKey, value: params[looseKey] };
  }

  // 6. Levenshtein edit distance check (distance <= 2)
  const getEditDistance = (a: string, b: string): number => {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
          );
        }
      }
    }
    return matrix[b.length][a.length];
  };

  const bestKey = Object.keys(params).find(k => {
    const kNorm = k.toLowerCase().replace(/[^a-z0-9]/g, "");
    return getEditDistance(collapsedPlaceholder, collapseRepeats(kNorm)) <= 2 || getEditDistance(normPlaceholder, kNorm) <= 2;
  });
  if (bestKey !== undefined) {
    return { keyMatched: bestKey, value: params[bestKey] };
  }

  return null;
}

export const getDashboardWidgetDrilldownData = async (
  dashboardComponentId: number,
  drilldownStoreProcedure: string,
  parameters: Record<string, any> = {},
  bypassCache: boolean = false
): Promise<ApiResponse<any>> => {
  const cleanParams = { ...parameters };

  // Explicitly prioritize drilldown Groupby and otherCriteria from row data
  const explicitGroupBy = cleanParams.Groupby || cleanParams.GroupBy || cleanParams.groupBy || cleanParams.groupby;
  const explicitOtherCriteria = cleanParams.OtherCriteria || cleanParams.otherCriteria || cleanParams.othercritarea || cleanParams.othercriteria;

  // Normalize keys to standard casing
  const mappings: Record<string, string> = {
    groupby: "groupBy",
    othercritarea: "otherCriteria",
    othercriteria: "otherCriteria",
    drilldowncritarea: "drilldownCritarea",
    drilldowncriteria: "drilldownCritarea",
    formid: "formId",
    usermasterid: "userMasterId",
    userroleid: "userRoleId",
  };

  Object.keys(cleanParams).forEach((key) => {
    const lowerKey = key.toLowerCase();
    const targetKey = mappings[lowerKey];
    if (targetKey && targetKey !== key) {
      if (cleanParams[targetKey] === undefined || cleanParams[targetKey] === null || cleanParams[targetKey] === "") {
        cleanParams[targetKey] = cleanParams[key];
      }
      delete cleanParams[key];
    }
  });

  if (explicitGroupBy) {
    let cleanGrp = String(explicitGroupBy).trim();
    if (cleanGrp.startsWith("'") && cleanGrp.endsWith("'")) {
      cleanGrp = cleanGrp.substring(1, cleanGrp.length - 1);
    }
    cleanParams.groupBy = cleanGrp;
  }
  if (explicitOtherCriteria) {
    cleanParams.otherCriteria = String(explicitOtherCriteria).trim();
  }

  // Resolve placeholders in drilldownCritarea using cleanParams keys
  let template = cleanParams.drilldownCritarea || "";
  if (template) {
    const placeholderRegex = /\{([^}]+)\}/g;
    let match;
    const keysToDelete = new Set<string>();

    while ((match = placeholderRegex.exec(template)) !== null) {
      const placeholder = match[1];
      const matchResult = findParamValueForPlaceholder(cleanParams, placeholder);
      let replacement = "''";

      if (matchResult) {
        const val = matchResult.value;
        const strVal = String(val !== null && val !== undefined ? val : "");
        const isNumber = !isNaN(Number(strVal)) && !strVal.startsWith("0") && strVal.trim() !== "";
        replacement = isNumber ? strVal : `'${strVal.replace(/'/g, "''")}'`;

        keysToDelete.add(matchResult.keyMatched.toLowerCase());
      }

      template = template.replaceAll(match[0], replacement);
      keysToDelete.add(placeholder.toLowerCase());
      keysToDelete.add(placeholder.toLowerCase().replace(/[^a-z0-9]/g, ""));
    }
    cleanParams.drilldownCritarea = template;

    // Remove the keys that were consumed in the template from cleanParams
    Object.keys(cleanParams).forEach((key) => {
      const lowerKey = key.toLowerCase();
      const normKey = lowerKey.replace(/[^a-z0-9]/g, "");
      if (keysToDelete.has(lowerKey) || keysToDelete.has(normKey)) {
        delete cleanParams[key];
      }
    });
  }

  // Dynamically extract filter keys from filterCriteria
  const filterCriteriaKeys = new Set<string>();
  let filterCriteriaStr = cleanParams.filterCriteria || "";
  let extractedGroupBy = "";

  if (filterCriteriaStr) {
    if (filterCriteriaStr.trim().startsWith("{")) {
      try {
        const parsed = JSON.parse(filterCriteriaStr);
        if (parsed.groupBy || parsed.GroupBy || parsed.groupby) {
          extractedGroupBy = parsed.groupBy || parsed.GroupBy || parsed.groupby;
          delete parsed.groupBy;
          delete parsed.GroupBy;
          delete parsed.groupby;
          cleanParams.filterCriteria = JSON.stringify(parsed);
        }
      } catch { }
    } else {
      const parts = filterCriteriaStr.split(",");
      const remainingParts: string[] = [];

      parts.forEach((part: string) => {
        const eqIdx = part.indexOf("=");
        if (eqIdx > 0) {
          const key = part.substring(0, eqIdx).trim();
          const value = part.substring(eqIdx + 1).trim();
          if (key.toLowerCase() === "groupby") {
            let cleanVal = value;
            if (cleanVal.startsWith("'") && cleanVal.endsWith("'")) {
              cleanVal = cleanVal.substring(1, cleanVal.length - 1);
            }
            extractedGroupBy = cleanVal;
          } else {
            remainingParts.push(part);
            filterCriteriaKeys.add(key.toLowerCase());
          }
        } else {
          remainingParts.push(part);
        }
      });

      filterCriteriaStr = remainingParts.join(",");
      cleanParams.filterCriteria = filterCriteriaStr;
    }
  }

  // Only fall back to extractedGroupBy if cleanParams.groupBy is not already set
  if (!cleanParams.groupBy && extractedGroupBy) {
    cleanParams.groupBy = extractedGroupBy;
  }

  if (cleanParams.groupBy && typeof cleanParams.groupBy === "string") {
    let gVal = cleanParams.groupBy.trim();
    if (gVal.startsWith("'") && gVal.endsWith("'")) {
      gVal = gVal.substring(1, gVal.length - 1);
    }
    cleanParams.groupBy = gVal;
  }

  const body = buildCleanDashboardParameters(cleanParams, 10);
  const cacheKey = `${dashboardComponentId}_${drilldownStoreProcedure || ""}_${JSON.stringify(body)}`;

  if (!bypassCache) {
    const cached = widgetDataCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < 300000)) {
      return cached.data;
    }
    const inFlight = inFlightWidgetRequests.get(cacheKey);
    if (inFlight) {
      return await inFlight;
    }
  }

  const promise = (async () => {
    try {
      const response = await httpClient.post<ApiResponse<any>>(
        API_ENDPOINTS.DASHBOARD_WIDGET_DATA,
        {
          dashboardComponentId,
          drilldownStoreProcedure,
          parameters: body
        }
      );

      if (response && response.code === 200) {
        widgetDataCache.set(cacheKey, { data: response, timestamp: Date.now() });
      }

      return response;
    } finally {
      inFlightWidgetRequests.delete(cacheKey);
    }
  })();

  if (!bypassCache) {
    inFlightWidgetRequests.set(cacheKey, promise);
  }

  return await promise;
};