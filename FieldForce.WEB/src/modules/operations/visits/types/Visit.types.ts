export interface VisitItem extends Record<string, unknown> {
  visitId: number;
  accountName?: string;
  sourceFormId?: number;
}

export type VisitRequest = Record<string, unknown>;
