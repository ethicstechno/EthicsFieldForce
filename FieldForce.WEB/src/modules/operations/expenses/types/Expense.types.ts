export interface ExpenseItem extends Record<string, unknown> {
  expenseId: number;
  expenseTypeName?: string;
}

export type ExpenseRequest = Record<string, unknown>;
