import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type {
  MapRouteDaySummary,
  MapRoutePoint,
  MapRouteUser,
} from "../types/MapRoute.types";

function unwrapRows(raw: unknown): Record<string, unknown>[] {
  if (Array.isArray(raw)) return raw as Record<string, unknown>[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as Record<string, unknown>[];
    if (Array.isArray(obj.Data)) return obj.Data as Record<string, unknown>[];
  }
  return [];
}

function toDdMmYyyy(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return isoDate;
}

function mapUserRows(rows: Record<string, unknown>[]): MapRouteUser[] {
  return rows
    .map((r) => {
      const userId = Number(r.userId ?? r.UserId ?? r.id ?? r.ID ?? 0);
      const fullName = [r.firstName ?? r.FirstName, r.lastName ?? r.LastName]
        .filter(Boolean)
        .join(" ")
        .trim();
      const userName = String(
        r.userName ?? r.UserName ?? r.name ?? r.Name ?? fullName ?? ""
      ).trim();
      const personalMobileNo = String(
        r.personalMobileNo ?? r.PersonalMobileNo ?? r.mobileNo ?? r.MobileNo ?? ""
      ).trim();
      return { userId, userName, personalMobileNo };
    })
    .filter((u) => u.userId > 0 && u.userName.length > 0);
}

function mapRouteRows(rows: Record<string, unknown>[]): MapRoutePoint[] {
  return rows
    .map((r) => {
      const latitude = Number(r.latitude ?? r.Latitude ?? 0);
      const longitude = Number(r.longitude ?? r.Longitude ?? 0);
      const locationType = String(
        r.locationType ?? r.LocationType ?? r.locationtype ?? r.Locationtype ?? "Intermediate"
      );
      return {
        userId: Number(r.userId ?? r.UserId ?? 0),
        userName: String(r.userName ?? r.UserName ?? ""),
        locationType,
        latitude,
        longitude,
        location: String(r.location ?? r.Location ?? ""),
        locationTime: String(r.locationTime ?? r.LocationTime ?? r.createTime ?? r.CreateTime ?? ""),
        tripDate: String(r.tripDate ?? r.TripDate ?? r.createDate ?? r.CreateDate ?? ""),
        eventDateTime: (r.eventDateTime ?? r.EventDateTime ?? r.createDateTime ?? r.CreateDateTime ?? null) as string | null,
        title: String(r.title ?? r.Title ?? locationType),
        mapKM: Number(r.mapKM ?? r.MapKM ?? 0),
        readingKM: Number(r.readingKM ?? r.ReadingKM ?? 0),
      };
    })
    .filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && (p.latitude !== 0 || p.longitude !== 0));
}

export const getMapRouteUsers = async (userId = 0): Promise<MapRouteUser[]> => {
  try {
    const res = await apiRequest<ApiStatusResponse<MapRouteUser[]>>(
      `${API_ENDPOINTS.MAP_ROUTE_USERS}?userId=${encodeURIComponent(userId)}`
    );
    const mapped = mapUserRows(unwrapRows(res));
    if (mapped.length > 0) return mapped;
  } catch {
    // Fallback to existing UserProfile/GetUserList endpoint
  }

  const fallbackRes = await apiRequest<unknown>(API_ENDPOINTS.LOOKUP_USER_LIST, {
    method: "POST",
    body: { userId },
  });
  return mapUserRows(unwrapRows(fallbackRes));
};

export const getMapRouteList = async (
  userId: number,
  startDate: string,
  endDate?: string
): Promise<MapRoutePoint[]> => {
  try {
    const res = await apiRequest<ApiStatusResponse<MapRoutePoint[]>>(
      API_ENDPOINTS.MAP_ROUTE_LIST_GET,
      {
        method: "POST",
        body: { userId, startDate, endDate: endDate || startDate },
      }
    );
    return mapRouteRows(unwrapRows(res));
  } catch {
    // Fallback to existing Attendance/GetUserLocationList endpoint
    const fromDate = toDdMmYyyy(startDate);
    const toDate = toDdMmYyyy(endDate || startDate);
    const fallbackRes = await apiRequest<unknown>(API_ENDPOINTS.ATTENDANCE_USER_LOCATIONS, {
      method: "POST",
      body: { userId, fromDate, toDate },
    });
    return mapRouteRows(unwrapRows(fallbackRes));
  }
};

export const getMapRouteDaySummary = async (
  userId: number,
  startDate: string,
  endDate?: string
): Promise<MapRouteDaySummary | null> => {
  try {
    const res = await apiRequest<ApiStatusResponse<MapRouteDaySummary | null>>(
      API_ENDPOINTS.MAP_ROUTE_DAY_SUMMARY_GET,
      {
        method: "POST",
        body: { userId, startDate, endDate: endDate || startDate },
      }
    );
    return res?.data ?? null;
  } catch {
    return null;
  }
};

export const getMapRouteDirections = async (
  points: { lat: number; lng: number }[]
): Promise<{ lat: number; lng: number }[]> => {
  if (points.length < 2) return points;
  try {
    const res = await apiRequest<ApiStatusResponse<{ lat: number; lng: number }[]>>(
      API_ENDPOINTS.MAP_ROUTE_DIRECTIONS,
      {
        method: "POST",
        body: { points },
      }
    );
    return Array.isArray(res?.data) && res.data.length > 1 ? res.data : points;
  } catch {
    return points;
  }
};
