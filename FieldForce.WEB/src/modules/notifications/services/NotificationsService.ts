import { apiRequest } from "../../../api/httpClient";

import { API_ENDPOINTS } from "../../../common/config/api.config";
export interface NotificationItem {
  notificationId?: number;
  notificationDetailsId?: number;
  fromUserMasterId?: number;
  fromUserName?: string;
  toUserMasterId?: number;
  toUserName?: string;
  sentDateTime?: string;
  messageSentDevice?: string;
  notificationType?: number;
  notificationTitle?: string;
  notificationMessage?: string;
  isRead?: boolean;
}

export interface NotificationCountResponse {
  unreadCount?: number;
  totalCount?: number;
}

export const notificationsList = (userId = 0) => {
  return apiRequest<NotificationItem[]>(API_ENDPOINTS.NOTIFICATION_LIST_GET, {
    method: "POST",
    body: { userId },
  });
};

export const notificationCountGet = (userId = 0) => {
  return apiRequest<NotificationCountResponse>(API_ENDPOINTS.NOTIFICATION_COUNT_GET, {
    method: "POST",
    body: { userId },
  });
};

export const notificationReadUpdate = (userId = 0, notificationDetailsId = 0, isReadAll = 0) => {
  return apiRequest<unknown>(API_ENDPOINTS.NOTIFICATION_READ_UPDATE, {
    method: "POST",
    body: { userId, notificationDetailsId, isReadAll },
  });
};
