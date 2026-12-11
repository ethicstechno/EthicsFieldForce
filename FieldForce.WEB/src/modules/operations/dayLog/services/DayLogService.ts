import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type {
  DayLogApiResponse,
  DayLogModel,
  DayLogMonthEntry,
  DayLogStatusResponse,
  TravelModeOption,
} from "../types/DayLog.types";

export const getDayLogTodayStatus = (userMasterId: number, date?: string) => {
  const url = date
    ? `${API_ENDPOINTS.DAYLOG_TODAY_STATUS}/${userMasterId}?date=${encodeURIComponent(date)}`
    : `${API_ENDPOINTS.DAYLOG_TODAY_STATUS}/${userMasterId}`;
  return apiRequest<DayLogApiResponse<DayLogStatusResponse>>(url);
};

export const getDayLogMonthStatus = (userMasterId: number, year: number, month: number) => {
  const url = `${API_ENDPOINTS.DAYLOG_MONTH_STATUS}/${userMasterId}?year=${year}&month=${month}`;
  return apiRequest<DayLogApiResponse<DayLogMonthEntry[]>>(url);
};

export const insertUpdateDayLog = (payload: DayLogModel) =>
  apiRequest<DayLogApiResponse<number>>(API_ENDPOINTS.DAYLOG_INSERT_UPDATE, {
    method: "POST",
    body: payload,
  });

export const uploadDayLogFiles = (files: File[], formId?: number, dayLogId?: number) => {
  const formData = new FormData();
  files.forEach((f) => formData.append("files", f));
  const params: string[] = [];
  if (formId !== undefined && formId !== null) params.push(`formId=${formId}`);
  if (dayLogId !== undefined && dayLogId !== null) params.push(`dayLogId=${dayLogId}`);
  const url = params.length > 0 ? `${API_ENDPOINTS.DAYLOG_UPLOAD}?${params.join("&")}` : API_ENDPOINTS.DAYLOG_UPLOAD;
  return apiRequest<DayLogApiResponse<{ id: string; url: string }[]>>(url, {
    method: "POST",
    body: formData,
  });
};

export const reverseGeocodeCoords = async (lat: number, lng: number): Promise<string> => {
  try {
    const res = await apiRequest<DayLogApiResponse<{ address?: string }>>(
      `${API_ENDPOINTS.DAYLOG_REVERSE_GEOCODE}?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`
    );
    return String(res?.data?.address ?? "").trim();
  } catch {
    return "";
  }
};

export const getTravelModes = async (userId = 0): Promise<TravelModeOption[]> => {
  try {
    const res = await apiRequest<DayLogApiResponse<{ items?: TravelModeOption[] }>>(
      API_ENDPOINTS.DAYLOG_TRAVEL_MODE_SEARCH,
      {
        method: "POST",
        body: { userId },
      }
    );
    if (res?.data?.items && Array.isArray(res.data.items)) {
      return res.data.items;
    }
  } catch {
    // fallback to trip vehicle types
  }
  try {
    const fallback = await apiRequest<TravelModeOption[]>(API_ENDPOINTS.TRIP_VEHICLE_TYPES, {
      method: "POST",
      body: { userId },
    });
    return Array.isArray(fallback) ? fallback : [];
  } catch {
    return [];
  }
};
