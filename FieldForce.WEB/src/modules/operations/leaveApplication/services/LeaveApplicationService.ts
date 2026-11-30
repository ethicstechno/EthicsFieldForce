import { apiRequest } from "../../../../api/httpClient";
import type { LeaveApplicationRequest } from "../types/LeaveApplication.types";

function fmtDate(d: Date): string {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function getDateBounds() {
  const now = new Date();
  return {
    today: fmtDate(now),
    firstOfMonth: fmtDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    endOfMonth: fmtDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
}

export const leaveApplicationList = (userId = 0) => {
  const { firstOfMonth, endOfMonth } = getDateBounds();
  return apiRequest<unknown>("/api/Attendance/GetLeaveApplicationEntryList", {
    method: "POST",
    body: { userId, fromDate: firstOfMonth, toDate: endOfMonth },
  });
}

export const leaveApplicationGetById = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Attendance/GetLeaveApplicationEntryDetails", {
    method: "POST",
    body: { leaveApplicationId: id, userId },
  });

export const leaveApplicationInsertUpdate = (payload: LeaveApplicationRequest) =>
  apiRequest<unknown>("/api/Attendance/LeaveApplicationAddUpdate", {
    method: "POST",
    body: payload,
  });

export const leaveApplicationDelete = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Attendance/LeaveApplicationDelete", {
    method: "POST",
    body: { leaveApplicationId: id, userId },
  });
