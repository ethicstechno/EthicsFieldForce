export interface QuotationItem extends Record<string, unknown> {
  quotationId: number;
  accountName?: string;
  sourceFormId?: number;
}

export type QuotationRequest = Record<string, unknown>;
