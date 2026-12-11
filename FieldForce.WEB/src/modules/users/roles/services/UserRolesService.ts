import { apiRequest } from "../../../../api/httpClient";
import type { UserRolesRequest } from "../types/UserRoles.types";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
export const userRolesList = () =>
  apiRequest<unknown>(API_ENDPOINTS.USER_ROLE_GET);

export const userRolesGetById = (id: number) =>
  apiRequest<unknown>(`${API_ENDPOINTS.USER_ROLE_VIEW}/${id}`);

export const userRolesInsertUpdate = (payload: UserRolesRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.USER_ROLE_SAVE, {
    method: "POST",
    body: payload,
  });

export const userRolesDelete = (id: number) =>
  apiRequest<unknown>(API_ENDPOINTS.USER_ROLE_DELETE, {
    method: "POST",
    body: { id },
  });
