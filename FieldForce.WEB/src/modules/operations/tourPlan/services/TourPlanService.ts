import { apiRequest } from "../../../../api/httpClient";
import type { TourPlanRequest } from "../types/TourPlan.types";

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

export const tourPlanList = (userId = 0, fromDate?: string, toDate?: string) => {
  const bounds = getDateBounds();
  return apiRequest<unknown>(API_ENDPOINTS.TOUR_PLAN_GET, {
    method: "POST",
    body: {
      tourPlanId: 0,
      userId,
      fromDate: fromDate || "2024-01-01",
      toDate: toDate || bounds.endOfMonth,
      parameterString: "",
    },
  });
};

export const tourPlanInsertUpdate = (payload: TourPlanRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.TOUR_PLAN_SAVE, {
    method: "POST",
    body: payload,
  });

export const tourPlanDelete = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.TOUR_PLAN_DELETE, {
    method: "POST",
    body: { tourPlanId: id, userId },
  });
