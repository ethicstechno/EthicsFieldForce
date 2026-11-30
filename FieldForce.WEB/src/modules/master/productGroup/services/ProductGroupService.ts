import { apiRequest } from "../../../../api/httpClient";
import { API_CONFIG } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";

const BASE = `${API_CONFIG.apiPrefix}/ProductGroup`;

export const productGroupList = () =>
  apiRequest<ApiStatusResponse<unknown[]>>(`${BASE}/get`);

export const productGroupGetById = (id: number) =>
  apiRequest<ApiStatusResponse<Record<string, unknown>>>(`${BASE}/view/${id}`);

export const productGroupInsertUpdate = (payload: Record<string, unknown>) =>
  apiRequest<ApiStatusResponse>(`${BASE}/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const productGroupDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { id },
  });
