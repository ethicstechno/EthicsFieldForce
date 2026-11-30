import { apiRequest } from "../../../../api/httpClient";
import type { QuotationRequest } from "../types/Quotation.types";

function fmtDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const quotationList = (userId = 0) => {
  const now = new Date();
  return apiRequest<unknown>("/api/Quotation/GetQuotationList", {
    method: "POST",
    body: {
      quotationId: 0,
      userId,
      fromDate: "2024-01-01",
      toDate: fmtDate(now),
      statusId: 0,
      parameterString: "",
    },
  });
};

export const quotationGetById = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Quotation/QuotationDetailsGet", {
    method: "POST",
    body: { quotationId: id, userId, parameterString: "" },
  });

export const quotationInsertUpdate = (payload: QuotationRequest) =>
  apiRequest<unknown>("/api/Quotation/QuotationInsertUpdate", {
    method: "POST",
    body: payload,
  });

export const quotationDelete = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Quotation/QuotationDelete", {
    method: "POST",
    body: { quotationId: id, userId },
  });
