export interface ProductItem extends Record<string, unknown> {
  productId: number;
  productName?: string;
}

export type ProductRequest = Record<string, unknown>;
