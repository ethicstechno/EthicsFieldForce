export interface UsersItem extends Record<string, unknown> {
  userId: number;
  userName?: string;
}

export type UsersRequest = Record<string, unknown>;
