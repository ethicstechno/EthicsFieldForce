import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";

const BASE = API_ENDPOINTS.MASTER_EXPENSE_TYPE;

export const expenseTypeList = (sourceFormId = 0) =>
  apiRequest<ApiStatusResponse<unknown[]>>(
    `${BASE}/get${sourceFormId > 0 ? `?sourceFormId=${sourceFormId}` : ""}`
  );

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
