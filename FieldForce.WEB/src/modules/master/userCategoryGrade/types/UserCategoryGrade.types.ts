export interface UserCategoryGradeItem extends Record<string, unknown> {
  categoryMasterId: number;
  categoryName?: string;
}

export type UserCategoryGradeRequest = Record<string, unknown>;
