export interface ExpenseTypeItem extends Record<string, unknown> {
  expenseTypeId: number;
  expenseTypeName?: string;
  sourceFormId?: number;
}

export type ExpenseTypeRequest = Record<string, unknown>;
