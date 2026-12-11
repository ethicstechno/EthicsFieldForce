import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";

const BASE = API_ENDPOINTS.MASTER_MEDIA_LIBRARY;

export const mediaLibraryList = (sourceFormId = 0) =>
  apiRequest<ApiStatusResponse<unknown[]>>(
    `${BASE}/get${sourceFormId > 0 ? `?sourceFormId=${sourceFormId}` : ""}`
  );

export const mediaLibraryGetById = (id: number) =>
  apiRequest<ApiStatusResponse<Record<string, unknown>>>(`${BASE}/view/${id}`);

export const mediaLibraryInsertUpdate = (payload: Record<string, unknown>) =>
  apiRequest<ApiStatusResponse>(`${BASE}/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const mediaLibraryDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { id },
  });

export const mediaLibraryDetailsDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/detailsdelete`, {
    method: "POST",
    body: { id },
  });
