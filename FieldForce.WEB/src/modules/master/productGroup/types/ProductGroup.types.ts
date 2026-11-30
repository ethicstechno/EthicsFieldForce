export interface ProductGroupItem extends Record<string, unknown> {
  productGroupId: number;
  productGroupName?: string;
}

export type ProductGroupRequest = Record<string, unknown>;
