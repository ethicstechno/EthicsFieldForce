import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type { ExpenseRequest } from "../types/Expense.types";

const BASE = API_ENDPOINTS.EXPENSES_BASE;

export interface ExpenseFilterParams {
  userId?: number;
  startDate: string;
  enddate: string;
  userIdFilter?: number;
  companyMasterId?: number;
}

export interface ExpenseApprovePayload {
  expenseId: number;
  approvedAmount: number;
  remarks: string;
  isApprove: boolean;
}

export const expenseApproveList = (params: ExpenseFilterParams) =>
  apiRequest<ApiStatusResponse<unknown[]>>(`${BASE}/get`, {
    method: "POST",
    body: {
      userId: params.userId ?? 0,
      startDate: params.startDate,
      enddate: params.enddate,
      entryUserId: params.userId ?? 0,
      userIdFilter: params.userIdFilter ?? 0,
      companyMasterId: params.companyMasterId ?? 0,
    },
  });

export const expenseMassApprove = (items: ExpenseApprovePayload[]) =>
  apiRequest<ApiStatusResponse>(`${BASE}/mass-approve`, {
    method: "POST",
    body: items,
  });

export const expenseUserDropdown = () =>
  apiRequest<unknown[]>(API_ENDPOINTS.LOOKUP_USER_LIST, {
    method: "POST",
    body: { userId: 0 },
  });

export const expenseCompanyDropdown = (userId = 0) =>
  apiRequest<unknown[]>(API_ENDPOINTS.LOOKUP_COMPANY_LIST, {
    method: "POST",
    body: { companyMasterId: 0, userId, parameterString: "" },
  });

export const expenseEntryList = (userId = 0, fromDate = "2024-01-01", toDate?: string, sourceFormId = 0) => {
  const now = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return apiRequest<unknown>(API_ENDPOINTS.EXPENSE_ENTRY_LIST, {
    method: "POST",
    body: { userId, fromDate, toDate: toDate ?? fmt(now), sourceFormId },
  });
};

export const expenseList = expenseEntryList;

export const expenseGetById = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.EXPENSE_ENTRY_DETAILS, {
    method: "POST",
    body: { expenseId: id, userId },
  });

export const expenseInsertUpdate = (payload: ExpenseRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.EXPENSE_SAVE, {
    method: "POST",
    body: payload,
  });

export const expenseDelete = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.EXPENSE_DELETE, {
    method: "POST",
    body: { expenseId: id, userId },
  });
