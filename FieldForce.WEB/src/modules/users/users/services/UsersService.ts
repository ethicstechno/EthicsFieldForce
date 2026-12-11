import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { UsersRequest } from "../types/Users.types";

export const usersList = async (_userId = 0, sourceFormId = 0) => {
  const endpoint = sourceFormId
    ? `${API_ENDPOINTS.USERS_GET}?sourceFormId=${sourceFormId}`
    : API_ENDPOINTS.USERS_GET;
  const res = await apiRequest<unknown>(endpoint);
  if (res && typeof res === "object" && "data" in res && Array.isArray((res as { data?: unknown }).data)) {
    const mapped = (res as { data: Record<string, unknown>[] }).data.map((row) => ({
      ...row,
      email: row.email ?? row.companyEmailId ?? row.personalEmailId ?? "",
      mobileNo: row.mobileNo ?? row.companyMobileNo ?? row.personalMobileNo ?? "",
    }));
    return { ...(res as Record<string, unknown>), data: mapped };
  }
  return res;
};

export const usersGetById = (id: number) =>
  apiRequest<unknown>(`${API_ENDPOINTS.USERS_VIEW}/${id}`);

export const usersInsertUpdate = (payload: UsersRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.USERS_SAVE, {
    method: "POST",
    body: payload,
  });

export const usersDelete = (id: number) =>
  apiRequest<unknown>(API_ENDPOINTS.USERS_DELETE, {
    method: "POST",
    body: { id },
  });
