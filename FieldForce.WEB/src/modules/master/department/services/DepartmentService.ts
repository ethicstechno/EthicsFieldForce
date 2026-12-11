import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type { DepartmentItem, DepartmentRequest } from "../types/Department.types";

const BASE = API_ENDPOINTS.MASTER_DEPARTMENT;

export const departmentList = (sourceFormId = 0) =>
  apiRequest<ApiStatusResponse<DepartmentItem[]>>(
    `${BASE}/get${sourceFormId > 0 ? `?sourceFormId=${sourceFormId}` : ""}`
  );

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
