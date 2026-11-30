export interface NotificationsItem extends Record<string, unknown> {
  notificationDetailsId: number;
  notificationTitle?: string;
}

export type NotificationsRequest = Record<string, unknown>;
