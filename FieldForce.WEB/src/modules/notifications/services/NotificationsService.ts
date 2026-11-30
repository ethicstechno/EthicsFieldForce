import { apiRequest } from "../../../api/httpClient";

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
  return apiRequest<NotificationItem[]>("/api/usernotificationget", {
    method: "POST",
    body: { userId },
  });
};

export const notificationCountGet = (userId = 0) => {
  return apiRequest<NotificationCountResponse>("/api/notificationcountget", {
    method: "POST",
    body: { userId },
  });
};

export const notificationReadUpdate = (userId = 0, notificationDetailsId = 0, isReadAll = 0) => {
  return apiRequest<unknown>("/api/notificationreadupdate", {
    method: "POST",
    body: { userId, notificationDetailsId, isReadAll },
  });
};
