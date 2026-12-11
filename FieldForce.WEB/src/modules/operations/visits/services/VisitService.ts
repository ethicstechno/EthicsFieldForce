import { apiRequest } from "../../../../api/httpClient";
import type { VisitRequest } from "../types/Visit.types";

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

export const visitList = (userId = 0, sourceFormId = 0) => {
  const { today } = getDateBounds();
  return apiRequest<unknown>(API_ENDPOINTS.VISIT_LIST, {
    method: "POST",
    body: { userId, startDate: "2024-01-01", endDate: today, sourceFormId },
  });
}

export const visitGetById = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.VISIT_DETAILS, {
    method: "POST",
    body: { visitId: id, userId },
  });

export const visitInsertUpdate = (payload: VisitRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.VISIT_SAVE, {
    method: "POST",
    body: payload,
  });

export const visitDelete = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.VISIT_DELETE, {
    method: "POST",
    body: { visitId: id, userId },
  });

export interface VisitFromPlaceInfo {
  tripId?: number;
  dayLogId?: number;
  tripFromPlace?: string;
  tripFromPlaceLatitude?: number;
  tripFromPlaceLongitude?: number;
  previousVisitId?: number;
  fromPlace?: string;
  fromPlaceLatitude?: number;
  fromPlaceLongitude?: number;
  userId?: number;
}

export const getVisitFromPlace = (userId = 0) =>
  apiRequest<VisitFromPlaceInfo[]>(API_ENDPOINTS.VISIT_FROM_PLACE, {
    method: "POST",
    body: { userId },
  });
