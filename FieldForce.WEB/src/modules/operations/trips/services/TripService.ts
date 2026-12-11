import { apiRequest } from "../../../../api/httpClient";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
function fmtYyyyMmDd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const tripList = (userId = 0) => {
  const now = new Date();
  const today = fmtYyyyMmDd(now);
  return apiRequest<unknown>(API_ENDPOINTS.TRIP_LIST, {
    method: "POST",
    body: { userId, startDate: "2024-01-01", endDate: today },
  });
};

export const getTripVehicleTypes = (userId = 0) =>
  apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.TRIP_VEHICLE_TYPES, {
    method: "POST",
    body: { userId },
  });

export const tripStart = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>(API_ENDPOINTS.TRIP_START, {
    method: "POST",
    body: payload,
  });

export const tripEnd = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>(API_ENDPOINTS.TRIP_END, {
    method: "POST",
    body: payload,
  });

export const sendUserTripLocation = (payload: {
  userId: number;
  tripId: number;
  latitude: number;
  longitude: number;
  location: string;
  mapKM: number;
}) =>
  apiRequest<Record<string, unknown>>(API_ENDPOINTS.TRIP_SEND_LOCATION, {
    method: "POST",
    body: payload,
  });
