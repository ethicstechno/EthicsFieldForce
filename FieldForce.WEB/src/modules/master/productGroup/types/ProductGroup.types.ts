export interface ProductGroupItem extends Record<string, unknown> {
  productGroupId: number;
  productGroupName?: string;
  sourceFormId?: number;
}

export type ProductGroupRequest = Record<string, unknown>;
