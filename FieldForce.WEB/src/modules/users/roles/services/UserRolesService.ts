import { apiRequest } from "../../../../api/httpClient";
import type { UserRolesRequest } from "../types/UserRoles.types";

export const userRolesList = () =>
  apiRequest<unknown>("/api/v1/userrole/get");

export const userRolesGetById = (id: number) =>
  apiRequest<unknown>(`/api/v1/userrole/view/${id}`);

export const userRolesInsertUpdate = (payload: UserRolesRequest) =>
  apiRequest<unknown>("/api/v1/userrole/insertupdate", {
    method: "POST",
    body: payload,
  });

export const userRolesDelete = (id: number) =>
  apiRequest<unknown>("/api/v1/userrole/delete", {
    method: "POST",
    body: { id },
  });
