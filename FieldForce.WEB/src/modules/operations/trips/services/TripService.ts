import { apiRequest } from "../../../../api/httpClient";

function fmtYyyyMmDd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const tripList = (userId = 0) => {
  const now = new Date();
  const firstOfMonth = fmtYyyyMmDd(new Date(now.getFullYear(), now.getMonth(), 1));
  const today = fmtYyyyMmDd(now);
  return apiRequest<unknown>("/api/Trip/GetTripList", {
    method: "POST",
    body: { userId, startDate: firstOfMonth, endDate: today },
  });
};

export const getTripVehicleTypes = (userId = 0) =>
  apiRequest<Record<string, unknown>[]>("/api/Trip/GetVehicleTypeList", {
    method: "POST",
    body: { userId },
  });

export const tripStart = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>("/api/Trip/TripStart", {
    method: "POST",
    body: payload,
  });

export const tripEnd = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>("/api/Trip/TripEnd", {
    method: "POST",
    body: payload,
  });
