import { apiRequest } from "../../../../api/httpClient";
import { API_CONFIG } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type { DepartmentItem, DepartmentRequest } from "../types/Department.types";

const BASE = `${API_CONFIG.apiPrefix}/Department`;

export const departmentList = () =>
  apiRequest<ApiStatusResponse<DepartmentItem[]>>(`${BASE}/get`);

export const departmentGetById = (id: number) =>
  apiRequest<ApiStatusResponse<DepartmentItem>>(`${BASE}/view/${id}`);

export const departmentInsertUpdate = (payload: DepartmentRequest) =>
  apiRequest<ApiStatusResponse>(`${BASE}/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const departmentDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { id },
  });
