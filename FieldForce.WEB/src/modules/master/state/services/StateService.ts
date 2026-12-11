import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";

const BASE = API_ENDPOINTS.MASTER_STATE;

export const stateList = (sourceFormId = 0) =>
  apiRequest<ApiStatusResponse<unknown[]>>(
    `${BASE}/get${sourceFormId > 0 ? `?sourceFormId=${sourceFormId}` : ""}`
  );

export const stateGetById = (id: number) =>
  apiRequest<ApiStatusResponse<Record<string, unknown>>>(`${BASE}/view/${id}`);

export const stateInsertUpdate = (payload: Record<string, unknown>) =>
  apiRequest<ApiStatusResponse>(`${BASE}/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const stateDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { id },
  });
