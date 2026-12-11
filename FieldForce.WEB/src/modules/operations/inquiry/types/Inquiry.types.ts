export interface InquiryItem extends Record<string, unknown> {
  inquiryId: number;
  accountName?: string;
  sourceFormId?: number;
}

export type InquiryRequest = Record<string, unknown>;
