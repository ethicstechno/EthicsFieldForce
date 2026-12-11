import { apiRequest } from "../../../../api/httpClient";
import type { OrderRequest } from "../types/Order.types";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
function fmtDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const orderList = (userId = 0, sourceFormId = 0) => {
  const now = new Date();
  return apiRequest<unknown>(API_ENDPOINTS.ORDER_LIST, {
    method: "POST",
    body: {
      orderId: 0,
      userId,
      fromDate: "2024-01-01",
      toDate: fmtDate(now),
      parameterString: "",
      sourceFormId,
    },
  });
};

export const orderGetById = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.ORDER_DETAILS, {
    method: "POST",
    body: { orderId: id, userId, parameterString: "" },
  });

export const orderInsertUpdate = (payload: OrderRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.ORDER_SAVE, {
    method: "POST",
    body: payload,
  });

export const orderDelete = (id: number, userId = 0) =>
  apiRequest<unknown>(API_ENDPOINTS.ORDER_DELETE, {
    method: "POST",
    body: { orderId: id, userId },
  });
