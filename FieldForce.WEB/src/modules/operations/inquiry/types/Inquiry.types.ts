export interface InquiryItem extends Record<string, unknown> {
  inquiryId: number;
  accountName?: string;
}

export type InquiryRequest = Record<string, unknown>;
