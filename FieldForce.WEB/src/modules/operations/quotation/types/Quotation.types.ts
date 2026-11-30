export interface QuotationItem extends Record<string, unknown> {
  quotationId: number;
  accountName?: string;
}

export type QuotationRequest = Record<string, unknown>;
