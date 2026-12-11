export interface ProductItem extends Record<string, unknown> {
  productId: number;
  productName?: string;
  sourceFormId?: number;
}

export type ProductRequest = Record<string, unknown>;
