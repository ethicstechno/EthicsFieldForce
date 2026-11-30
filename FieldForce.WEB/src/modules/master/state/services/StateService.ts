import { apiRequest } from "../../../../api/httpClient";
import { API_CONFIG } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";

const BASE = `${API_CONFIG.apiPrefix}/State`;

export const stateList = () =>
  apiRequest<ApiStatusResponse<unknown[]>>(`${BASE}/get`);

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
