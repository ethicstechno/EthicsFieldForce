import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type {
  ControlSettingClientRequest,
  ControlSettingItem,
  ControlSettingRoleRequest,
  ControlSettingUserRequest,
  HeaderUdfSaveRequest,
  LookupSourceOption,
} from "../types/ControlSetting.types";

const BASE = API_ENDPOINTS.CONTROL_SETTING_MASTER_BASE;

export const controlSettingService = {
  get: (formId: number, userId: number, pageName = "", userRoleId = 0) =>
    apiRequest<ApiStatusResponse<ControlSettingItem[]>>(
      `${BASE}/get/${formId}/${userId}${pageName ? `/${encodeURIComponent(pageName)}` : ""}?userRoleId=${userRoleId}`
    ),

  saveUserOverrides: (payload: ControlSettingUserRequest[]) =>
    apiRequest<ApiStatusResponse>(`${BASE}/user/insert-update`, {
      method: "POST",
      body: payload,
    }),

  saveRoleOverrides: (payload: ControlSettingRoleRequest[]) =>
    apiRequest<ApiStatusResponse>(`${BASE}/role/insert-update`, {
      method: "POST",
      body: payload,
    }),

  saveClientOrUdf: (payload: ControlSettingClientRequest) =>
    apiRequest<ApiStatusResponse<{ controlSettingClientId: number; fieldName: string }>>(
      `${BASE}/insert-update-client`,
      {
        method: "POST",
        body: payload,
      }
    ),

  deleteClientOrUdf: (id: number, userId: number, formId = 0, controlSettingMasterId = 0) =>
    apiRequest<ApiStatusResponse>(`${BASE}/client-delete`, {
      method: "POST",
      body: { id, userId, formId, controlSettingMasterId },
    }),

  deleteUserOverride: (id: number, userId: number, formId = 0) =>
    apiRequest<ApiStatusResponse>(`${BASE}/user-delete`, {
      method: "POST",
      body: { id, userId, formId },
    }),

  saveHeaderUdf: (payload: HeaderUdfSaveRequest) =>
    apiRequest<ApiStatusResponse>(`${BASE}/udf/insert-update`, {
      method: "POST",
      body: payload,
    }),

  searchLookupSources: (q = "") =>
    apiRequest<ApiStatusResponse<LookupSourceOption[]>>(
      `${BASE}/lookup-source-search?q=${encodeURIComponent(q)}`
    ),
};
