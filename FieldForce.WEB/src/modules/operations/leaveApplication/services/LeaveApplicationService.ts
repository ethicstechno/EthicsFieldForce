import { apiRequest } from "../../../../api/httpClient";
import type { LeaveApplicationRequest } from "../types/LeaveApplication.types";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
function fmtDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getDateBounds() {
  const now = new Date();
  return {
    today: fmtDate(now),
    firstOfMonth: fmtDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    endOfMonth: fmtDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
}

export const leaveApplicationList = (userId = 0, sourceFormId = 0) => {
  const { endOfMonth } = getDateBounds();
  return apiRequest<unknown>(API_ENDPOINTS.LEAVE_LIST, {
    method: "POST",
    body: { userId, fromDate: "2024-01-01", toDate: endOfMonth, sourceFormId },
  });
}

export const leaveApplicationGetById = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.LEAVE_DETAILS, {
    method: "POST",
    body: { leaveApplicationId: id, userId },
  });

export const leaveApplicationInsertUpdate = (payload: LeaveApplicationRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.LEAVE_SAVE, {
    method: "POST",
    body: payload,
  });

export const leaveApplicationDelete = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.LEAVE_DELETE, {
    method: "POST",
    body: { leaveApplicationId: id, userId },
  });

export const leaveApprovalPendingList = (userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.LEAVE_APPROVAL_PENDING_GET, {
    method: "POST",
    body: { userId },
  });

export const leaveApplicationApproval = (payload: {
  leaveApplicationId: number;
  userId: number;
  leaveApprovalStatus: number;
  leaveApprovalRemarks: string;
}) =>
  apiRequest<unknown>(API_ENDPOINTS.LEAVE_APPROVAL_ACTION, {
    method: "POST",
    body: payload,
  });
