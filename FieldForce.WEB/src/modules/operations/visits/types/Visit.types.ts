export interface VisitItem extends Record<string, unknown> {
  visitId: number;
  accountName?: string;
}

export type VisitRequest = Record<string, unknown>;
