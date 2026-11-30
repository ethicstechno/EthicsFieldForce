import { apiRequest } from "../../../../api/httpClient";

function fmtYyyyMmDd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const attendanceList = (userId = 0, startDate?: string, endDate?: string) => {
  const now = new Date();
  const firstOfMonth = fmtYyyyMmDd(new Date(now.getFullYear(), now.getMonth(), 1));
  const today = fmtYyyyMmDd(now);
  return apiRequest<unknown>("/api/Attendance/GetDatewiseAttendance", {
    method: "POST",
    body: {
      userId,
      startDate: startDate || firstOfMonth,
      endDate: endDate || today,
    },
  });
};

export const getTodayAttendance = (userId = 0) =>
  apiRequest<Record<string, unknown>[]>("/api/Attendance/GetTodayAttendance", {
    method: "POST",
    body: { userId, createDateTime: fmtYyyyMmDd(new Date()) },
  });

export const getLastSyncLocation = (userId = 0) =>
  apiRequest<Record<string, unknown>[]>("/api/Attendance/GetUsersLastSyncLocation", {
    method: "POST",
    body: { userId },
  });

export const attendanceClockIn = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>("/api/Attendance/ClockIn", {
    method: "POST",
    body: payload,
  });

export const attendanceClockOut = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>("/api/Attendance/ClockOut", {
    method: "POST",
    body: payload,
  });
