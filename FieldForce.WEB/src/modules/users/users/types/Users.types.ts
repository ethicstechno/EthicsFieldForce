export interface UsersItem extends Record<string, unknown> {
  userId: number;
  userName?: string;
  sourceFormId?: number;
}

export type UsersRequest = Record<string, unknown>;
