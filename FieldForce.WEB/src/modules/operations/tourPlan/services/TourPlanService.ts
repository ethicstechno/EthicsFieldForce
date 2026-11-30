import { apiRequest } from "../../../../api/httpClient";
import type { TourPlanRequest } from "../types/TourPlan.types";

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
  return apiRequest<unknown>("/api/Trip/TourPlanGet", {
    method: "POST",
    body: {
      tourPlanId: 0,
      userId,
      fromDate: fromDate || bounds.firstOfMonth,
      toDate: toDate || bounds.endOfMonth,
      parameterString: "",
    },
  });
};

export const tourPlanInsertUpdate = (payload: TourPlanRequest) =>
  apiRequest<unknown>("/api/Trip/TourPlanInsertUpdate", {
    method: "POST",
    body: payload,
  });

export const tourPlanDelete = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Trip/TourPlanDelete", {
    method: "POST",
    body: { tourPlanId: id, userId },
  });
