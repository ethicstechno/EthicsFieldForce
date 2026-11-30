export interface OrderItem extends Record<string, unknown> {
  orderId: number;
  accountName?: string;
}

export type OrderRequest = Record<string, unknown>;
