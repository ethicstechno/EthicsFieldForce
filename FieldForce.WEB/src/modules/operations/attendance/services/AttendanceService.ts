import { apiRequest } from "../../../../api/httpClient";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
function fmtYyyyMmDd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const attendanceList = (userId = 0, startDate?: string, endDate?: string) => {
  const now = new Date();
  const today = fmtYyyyMmDd(now);
  return apiRequest<unknown>(API_ENDPOINTS.ATTENDANCE_DATEWISE, {
    method: "POST",
    body: {
      userId,
      startDate: startDate || "2024-01-01",
      endDate: endDate || today,
    },
  });
};

export const getTodayAttendance = (userId = 0) =>
  apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.ATTENDANCE_TODAY, {
    method: "POST",
    body: { userId, createDateTime: fmtYyyyMmDd(new Date()) },
  });

export const getLastSyncLocation = (userId = 0) =>
  apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.ATTENDANCE_USERS_LAST_LOCATION, {
    method: "POST",
    body: { userId },
  });

export const attendanceClockIn = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>(API_ENDPOINTS.ATTENDANCE_CLOCK_IN, {
    method: "POST",
    body: payload,
  });

export const attendanceClockOut = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>(API_ENDPOINTS.ATTENDANCE_CLOCK_OUT, {
    method: "POST",
    body: payload,
  });

export const sendUserLocation = (payload: {
  userId: number;
  attendanceId: number;
  latitude: number;
  longitude: number;
  location: string;
  mapKM: number;
}) =>
  apiRequest<Record<string, unknown>>(API_ENDPOINTS.ATTENDANCE_SEND_LOCATION, {
    method: "POST",
    body: payload,
  });
