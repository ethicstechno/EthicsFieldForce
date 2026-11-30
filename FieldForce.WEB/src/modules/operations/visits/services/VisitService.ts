import { apiRequest } from "../../../../api/httpClient";
import type { VisitRequest } from "../types/Visit.types";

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

export const visitList = (userId = 0) => {
  const { today, firstOfMonth } = getDateBounds();
  return apiRequest<unknown>("/api/Visit/GetVisitReport_ListAll", {
    method: "POST",
    body: { userId, startDate: firstOfMonth, endDate: today },
  });
}

export const visitGetById = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Visit/GetVisitReport_Details", {
    method: "POST",
    body: { visitId: id, userId },
  });

export const visitInsertUpdate = (payload: VisitRequest) =>
  apiRequest<unknown>("/api/Visit/VisitInsertUpdate", {
    method: "POST",
    body: payload,
  });

export const visitDelete = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Visit/VisitDelete", {
    method: "POST",
    body: { visitId: id, userId },
  });
