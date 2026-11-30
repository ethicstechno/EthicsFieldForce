export interface ExpenseTypeItem extends Record<string, unknown> {
  expenseTypeId: number;
  expenseTypeName?: string;
}

export type ExpenseTypeRequest = Record<string, unknown>;
