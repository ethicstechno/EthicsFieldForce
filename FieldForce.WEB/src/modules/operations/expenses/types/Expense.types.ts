export interface ExpenseItem extends Record<string, unknown> {
  expenseId: number;
  expenseTypeName?: string;
  sourceFormId?: number;
}

export type ExpenseRequest = Record<string, unknown>;
