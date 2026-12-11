import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";

const BASE = API_ENDPOINTS.MASTER_USER_CATEGORY_GRADE;

export const userCategoryGradeList = (sourceFormId = 0) =>
  apiRequest<ApiStatusResponse<unknown[]>>(
    `${BASE}/get${sourceFormId > 0 ? `?sourceFormId=${sourceFormId}` : ""}`
  );

export const userCategoryGradeGetById = (id: number) =>
  apiRequest<ApiStatusResponse<Record<string, unknown>>>(`${BASE}/view/${id}`);

export const userCategoryGradeInsertUpdate = (payload: Record<string, unknown>) =>
  apiRequest<ApiStatusResponse>(`${BASE}/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const userCategoryGradeDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { id },
  });
