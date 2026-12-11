import { apiRequest } from "../../../../api/httpClient";
import type { InquiryRequest } from "../types/Inquiry.types";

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

export const inquiryList = (userId = 0, sourceFormId = 0) => {
  const { today } = getDateBounds();
  return apiRequest<unknown>(API_ENDPOINTS.INQUIRY_LIST, {
    method: "POST",
    body: { userId, fromDate: "2024-01-01", toDate: today, sourceFormId },
  });
}

export const inquiryGetById = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.INQUIRY_DETAILS, {
    method: "POST",
    body: { inquiryId: id, userId, parameterString: "" },
  });

export const inquiryInsertUpdate = (payload: InquiryRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.INQUIRY_SAVE, {
    method: "POST",
    body: payload,
  });

export const inquiryDelete = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.INQUIRY_DELETE, {
    method: "POST",
    body: { inquiryId: id, userId },
  });
