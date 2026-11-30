import { apiRequest } from "../../../../api/httpClient";
import { API_CONFIG } from "../../../../common/config/api.config";
import type { UsersRequest } from "../types/Users.types";

export const usersList = async (_userId = 0) => {
  const res = await apiRequest<unknown>(`${API_CONFIG.apiPrefix}/users/get`);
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
  apiRequest<unknown>(`${API_CONFIG.apiPrefix}/users/view/${id}`);

export const usersInsertUpdate = (payload: UsersRequest) =>
  apiRequest<unknown>(`${API_CONFIG.apiPrefix}/users/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const usersDelete = (id: number) =>
  apiRequest<unknown>(`${API_CONFIG.apiPrefix}/users/delete`, {
    method: "POST",
    body: { id },
  });
