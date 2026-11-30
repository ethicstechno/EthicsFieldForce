import { apiRequest } from "../../../../api/httpClient";
import { API_CONFIG } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";

const BASE = `${API_CONFIG.apiPrefix}/ExpenseType`;

export const expenseTypeList = (_userId?: number) =>
  apiRequest<ApiStatusResponse<unknown[]>>(`${BASE}/get`);

export const expenseTypeGetById = (id: number) =>
  apiRequest<ApiStatusResponse<Record<string, unknown>>>(`${BASE}/view/${id}`);

export const expenseTypeInsertUpdate = (payload: Record<string, unknown>) =>
  apiRequest<ApiStatusResponse>(`${BASE}/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const expenseTypeDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { id },
  });
