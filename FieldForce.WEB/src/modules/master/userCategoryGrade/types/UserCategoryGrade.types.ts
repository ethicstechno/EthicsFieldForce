export interface UserCategoryGradeItem extends Record<string, unknown> {
  categoryMasterId: number;
  categoryName?: string;
  sourceFormId?: number;
}

export type UserCategoryGradeRequest = Record<string, unknown>;
