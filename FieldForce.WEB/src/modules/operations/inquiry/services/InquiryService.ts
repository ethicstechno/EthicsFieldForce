import { apiRequest } from "../../../../api/httpClient";
import type { InquiryRequest } from "../types/Inquiry.types";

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

export const inquiryList = (userId = 0) => {
  const { today, firstOfMonth } = getDateBounds();
  return apiRequest<unknown>("/api/Inquiry/GetEntryInquiryList", {
    method: "POST",
    body: { userId, fromDate: firstOfMonth, toDate: today },
  });
}

export const inquiryGetById = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Inquiry/InquiryDetailsGet", {
    method: "POST",
    body: { inquiryId: id, userId, parameterString: "" },
  });

export const inquiryInsertUpdate = (payload: InquiryRequest) =>
  apiRequest<unknown>("/api/Inquiry/InquiryInsertUpdate", {
    method: "POST",
    body: payload,
  });

export const inquiryDelete = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Inquiry/InquiryDelete", {
    method: "POST",
    body: { inquiryId: id, userId },
  });
