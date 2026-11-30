export interface LiveLocationItem extends Record<string, unknown> {
  userId: number;
  lastSyncLocation?: string;
}

export type LiveLocationRequest = Record<string, unknown>;
