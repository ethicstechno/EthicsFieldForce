import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type { DesignationItem, DesignationRequest } from "../types/Designation.types";

const BASE = API_ENDPOINTS.MASTER_DESIGNATION;

export const designationList = (sourceFormId = 0) =>
  apiRequest<ApiStatusResponse<DesignationItem[]>>(
    `${BASE}/get${sourceFormId > 0 ? `?sourceFormId=${sourceFormId}` : ""}`
  );

export const designationGetById = (id: number) =>
  apiRequest<ApiStatusResponse<DesignationItem>>(`${BASE}/view/${id}`);

export const designationInsertUpdate = (payload: DesignationRequest) =>
  apiRequest<ApiStatusResponse>(`${BASE}/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const designationDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { id },
  });
