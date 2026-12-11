import { httpClient } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiResponse, PagedResult } from "../../../../common/types/api.types";
import { executeLookupQuery } from "../../../../common/services/formulaService";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface DashboardConfigurationMappingItem {
  dashboardConfigurationId?: number;
  formId: number;
  placementRowIndex: number;
  placementColumnIndex: number;
  displayOrder: number;
  width: number;
  height: number;
}

export interface DashboardComponentItem {
  dashboardComponentId: number;
  componentTitle: string;
  componentTypeId: number;
  componentTypeName?: string;
  chartType?: string | null;
  resultStoreProcedure?: string | null;
  drilldownStoreProcedure?: string | null;
  resultApiUrl?: string | null;
  chartSettingsJson?: string | null;
  refreshIntervalSecond?: number | null;
  isFilterEnabled: boolean;
  isFullscreenEnabled: boolean;
  isExcelExportEnabled: boolean;
  isPdfExportEnabled: boolean;
  sourceFormId: number;
  placementRowIndex?: number;
  placementColumnIndex?: number;
  displayOrder?: number;
  width?: number;
  height?: number;
  mappingListJson?: string | null;
  isActive: boolean;
  createdDateTime?: string;
}

export interface DashboardComponentFilterItem {
  dashboardComponentFilterId: number;
  dashboardComponentId: number;
  controlName: string;
  controlType: string;
  fieldName?: string | null;
  fieldCaption?: string | null;
  dataType?: string | null;
  lookupSource?: string | null;
  lookupCode?: string | null;
  lookupQuery?: string | null;
  defaultValue?: string | null;
  defaultQuery?: string | null;
  searchCriteria?: string | null;
  displayOrder: number;
  isMandatory?: boolean | null;
  IsMandatory?: boolean | null;
  isActive: boolean;
  dropdownSource?: "List" | "Lookup" | "Query";
}

export interface DashboardComponentSavePayload {
  dashboardComponentId: number;
  componentTitle: string;
  componentTypeId: number;
  chartType?: string | null;
  resultStoreProcedure?: string | null;
  drilldownStoreProcedure?: string | null;
  resultApiUrl?: string | null;
  chartSettingsJson?: string | null;
  refreshIntervalSecond?: number | null;
  isFilterEnabled: boolean;
  isFullscreenEnabled: boolean;
  isExcelExportEnabled: boolean;
  isPdfExportEnabled: boolean;
  sourceFormId: number;
  placementRowIndex?: number;
  placementColumnIndex?: number;
  displayOrder?: number;
  width?: number;
  height?: number;
  mappingJson?: string | null;
  isActive: boolean;
  isDeleted: boolean;
  clientId?: number;
  entryUserMasterId: number;
  createdByUserMasterId?: number;
  updatedByUserMasterId?: number;
  createdDeviceId?: string;
  createdAppVersion?: string;
  updatedDeviceId?: string;
  updatedAppVersion?: string;
}

export interface DashboardComponentFilterSavePayload {
  dashboardComponentFilterId: number;
  dashboardComponentId: number;
  controlName: string;
  controlType: string;
  fieldName?: string | null;
  fieldCaption?: string | null;
  dataType?: string | null;
  lookupSource?: string | null;
  lookupCode?: string | null;
  lookupQuery?: string | null;
  defaultValue?: string | null;
  defaultQuery?: string | null;
  displayOrder: number;
  isMandatory?: boolean | null;
  isActive: boolean;
  isDeleted: boolean;
}

export interface DashboardComponentDeletePayload {
  id?: number;
  dashboardComponentId: number;
  userMasterId: number;
  formId: number;
  deletedDeviceId: string;
}

export interface DashboardComponentFilterDeletePayload {
  dashboardComponentFilterId: number;
  dashboardComponentId?: number;
  formId?: number;
  userMasterId: number;
  deletedDeviceId: string;
}

// ─── List ────────────────────────────────────────────────────────────────────

export const dashboardComponentMasterList = async (
  pageIndex: number = 1,
  pageSize: number = 10,
  searchString?: string,
  formId?: number,
  userMasterId?: number,
  sortBy: string = "",
  sortDirection: string = "",
  filterCriteria: string = "",
  otherCriteria: string = "",
  userRoleId?: number
): Promise<ApiResponse<PagedResult<DashboardComponentItem>>> => {
  const body = {
    pageIndex,
    pageSize,
    searchString: searchString || null,
    formId: formId ?? null,
    userMasterId: userMasterId || null,
    userRoleId: userRoleId ?? 0,
    sortBy,
    sortDirection,
    filterCriteria: (filterCriteria === "-" || filterCriteria === "undefined") ? "" : filterCriteria,
    otherCriteria: (otherCriteria === "-" || otherCriteria === "undefined") ? "" : otherCriteria,
  };

  return await httpClient.post<ApiResponse<PagedResult<DashboardComponentItem>>>(
    API_ENDPOINTS.DASHBOARD_COMPONENT_LIST,
    body
  );
};

export interface ComponentTypeOption {
  componentTypeId: number;
  componentTypeName: string;
}

export const getComponentTypes = async (): Promise<ApiResponse<ComponentTypeOption[]>> => {
  return await httpClient.get<ApiResponse<ComponentTypeOption[]>>(
    API_ENDPOINTS.DASHBOARD_COMPONENT_TYPES
  );
};

// ─── Get Single ──────────────────────────────────────────────────────────────

export const dashboardComponentMasterGet = async (
  dashboardComponentId: number,
  formId: number
): Promise<ApiResponse<DashboardComponentItem>> => {
  return await httpClient.get<ApiResponse<DashboardComponentItem>>(
    `${API_ENDPOINTS.DASHBOARD_COMPONENT_GET}/${dashboardComponentId}?formId=${formId}`
  );
};

// ─── Save Component ──────────────────────────────────────────────────────────

export const dashboardComponentMasterSave = async (
  payload: DashboardComponentSavePayload
): Promise<ApiResponse<number>> => {
  return await httpClient.post<ApiResponse<number>>(
    API_ENDPOINTS.DASHBOARD_COMPONENT_SAVE,
    payload
  );
};

// ─── Delete Component ────────────────────────────────────────────────────────

export const dashboardComponentMasterDelete = async (
  payload: DashboardComponentDeletePayload
): Promise<ApiResponse<boolean>> => {
  const compId = payload.dashboardComponentId || payload.id || 0;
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

// ─── Get Filters ─────────────────────────────────────────────────────────────

export const dashboardComponentFiltersGet = async (
  dashboardComponentId: number
): Promise<ApiResponse<DashboardComponentFilterItem[]>> => {
  return await httpClient.get<ApiResponse<DashboardComponentFilterItem[]>>(
    `${API_ENDPOINTS.DASHBOARD_COMPONENT_FILTER}/${dashboardComponentId}`
  );
};

// ─── Save Filter ─────────────────────────────────────────────────────────────

export const dashboardComponentFilterSave = async (
  payload: DashboardComponentFilterSavePayload
): Promise<ApiResponse<number>> => {
  return await httpClient.post<ApiResponse<number>>(
    API_ENDPOINTS.DASHBOARD_COMPONENT_FILTER_SAVE,
    payload
  );
};

// ─── Delete Filter ───────────────────────────────────────────────────────────

export const dashboardComponentFilterDelete = async (
  payload: DashboardComponentFilterDeletePayload
): Promise<ApiResponse<boolean>> => {
  const filterId = payload.dashboardComponentFilterId || (payload as any).id || 0;
  const compId = payload.dashboardComponentId || 0;
  return await httpClient.post<ApiResponse<boolean>>(
    API_ENDPOINTS.DASHBOARD_COMPONENT_FILTER_DELETE,
    {
      id: filterId,
      dashboardComponentFilterId: filterId,
      dashboardComponentId: compId,
      formId: payload.formId || compId,
      userMasterId: payload.userMasterId,
      deletedDeviceId: payload.deletedDeviceId,
    }
  );
};

// ─── Dashboard Filter Lookup Searches ─────────────────────────────────────────

export interface DashboardFilterLookupItem {
  value: string;
  label: string;
  text?: string;
}

export const getDashboardFilterLookupSources = async (
  searchString?: string
): Promise<string[]> => {
  try {
    const url = searchString
      ? `${API_ENDPOINTS.DASHBOARD_FILTER_LOOKUP_SEARCH}?searchString=${encodeURIComponent(searchString)}`
      : API_ENDPOINTS.DASHBOARD_FILTER_LOOKUP_SEARCH;
    const res = await httpClient.get<ApiResponse<DashboardFilterLookupItem[]>>(url);
    if (res && res.code === 200 && Array.isArray(res.data)) {
      return res.data.map((item) => item.value);
    }
  } catch (err) {
    console.error("[DashboardComponentSettingService] getDashboardFilterLookupSources API Error:", err);
  }
  return [];
};

export const getControlSettingLookupSources = async (
  searchString?: string
): Promise<string[]> => {
  return await getDashboardFilterLookupSources(searchString);
};

export const getDashboardFilterLookupCodes = async (
  searchString?: string
): Promise<string[]> => {
  // 1. Try dedicated dashboard API endpoint
  try {
    const url = searchString
      ? `${API_ENDPOINTS.DASHBOARD_FILTER_LOOKUP_CODE_SEARCH}?searchString=${encodeURIComponent(searchString)}`
      : API_ENDPOINTS.DASHBOARD_FILTER_LOOKUP_CODE_SEARCH;
    const res = await httpClient.get<ApiResponse<DashboardFilterLookupItem[]>>(url);
    if (res && res.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
      return res.data.map((item) => item.value);
    }
  } catch {
    // proceed to fallback
  }

  // 2. Fallback via executeLookupQuery
  try {
    const spQuery = searchString
      ? `EXEC ECSP_ControlSettingLookupCodeSearch @SearchString = '${searchString.replace(/'/g, "''")}'`
      : "EXEC ECSP_ControlSettingLookupCodeSearch";
    const res = await executeLookupQuery(spQuery);
    if (res && Array.isArray(res) && res.length > 0) {
      return res.map((r) => String(r.value || r.label).trim()).filter(Boolean);
    }
  } catch (err) {
    console.error("[DashboardComponentSettingService] getDashboardFilterLookupCodes Error:", err);
  }
  return [];
};

export const getControlSettingLookupCodes = getDashboardFilterLookupCodes;

