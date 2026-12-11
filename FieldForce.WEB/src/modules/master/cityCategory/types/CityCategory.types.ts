export interface CityCategoryItem extends Record<string, unknown> {
  cityCategoryId: number;
  cityCategoryName?: string;
  sourceFormId?: number;
}

export type CityCategoryRequest = Record<string, unknown>;
