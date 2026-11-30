import { apiRequest } from "../../../../api/httpClient";
import type { OrderRequest } from "../types/Order.types";

function fmtDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const orderList = (userId = 0) => {
  const now = new Date();
  return apiRequest<unknown>("/api/Order/GetOrderList", {
    method: "POST",
    body: {
      orderId: 0,
      userId,
      fromDate: "2024-01-01",
      toDate: fmtDate(now),
      parameterString: "",
    },
  });
};

export const orderGetById = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Order/GetOrderDetails", {
    method: "POST",
    body: { orderId: id, userId, parameterString: "" },
  });

export const orderInsertUpdate = (payload: OrderRequest) =>
  apiRequest<unknown>("/api/Order/OrderInsertUpdate", {
    method: "POST",
    body: payload,
  });

export const orderDelete = (id: number, userId = 0) =>
  apiRequest<unknown>("/api/Order/OrderDelete", {
    method: "POST",
    body: { orderId: id, userId },
  });
