export interface OrderItem extends Record<string, unknown> {
  orderId: number;
  accountName?: string;
  sourceFormId?: number;
}

export type OrderRequest = Record<string, unknown>;
