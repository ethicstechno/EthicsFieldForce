import { apiRequest } from "../../../../api/httpClient";
import { API_CONFIG } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type {
  DealerOrderItem,
  DealerProductItem,
  DefaultOrderSettings,
  OrderTimelineItem,
  ShippingAddressItem,
} from "../types/DealerOrder.types";

const BASE = `${API_CONFIG.apiPrefix}/DealerOrder`;

export const getDealerDefaultSettings = (formId = 214) =>
  apiRequest<ApiStatusResponse<DefaultOrderSettings[] | DefaultOrderSettings>>(
    `${BASE}/default-settings/${formId}`
  );

export const getDealerProducts = (userId: number, pageNo: number, parameterString = "") =>
  apiRequest<DealerProductItem[]>("/api/Order/GetProductListPageNoWise", {
    method: "POST",
    body: {
      productId: 0,
      parameterString,
      pageNo,
      userId,
    },
  });

export const getProductFilterDropdowns = (userId: number) =>
  apiRequest<Record<string, unknown>>("/api/DropDown/GetProductSearchListGet", {
    method: "POST",
    body: { userId, parameterString: "" },
  });

export const getShippingAddresses = (accountMasterId: number) =>
  apiRequest<ShippingAddressItem[]>("/api/AccountMaster/ShippingAddressGet", {
    method: "POST",
    body: { accountMasterId },
  });

export const saveDealerOrder = (payload: Record<string, unknown>) =>
  apiRequest<Record<string, unknown>>("/api/Order/OrderInsertUpdate", {
    method: "POST",
    body: payload,
  });

export const getDealerOrderList = (params: {
  userId: number;
  fromDate: string;
  toDate: string;
  orderStatus?: number;
}) =>
  apiRequest<DealerOrderItem[]>("/api/Order/GetOrderList", {
    method: "POST",
    body: {
      orderId: 0,
      userId: params.userId,
      fromDate: params.fromDate,
      toDate: params.toDate,
      orderStatus: params.orderStatus ?? 0,
      isFromApproval: 0,
      statusId: 0,
    },
  });

export const getDealerOrderDetails = (orderId: number) =>
  apiRequest<ApiStatusResponse<Record<string, unknown>[]>>(`${BASE}/details/${orderId}`);

export const deleteDealerOrder = (orderId: number, userId: number, remarks = "Deleted") =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { orderId, userId, remarks, parameterString: "" },
  });

export const getOrderTimeline = (orderId: number) =>
  apiRequest<ApiStatusResponse<OrderTimelineItem[]>>(`${BASE}/timeline/${orderId}`);
