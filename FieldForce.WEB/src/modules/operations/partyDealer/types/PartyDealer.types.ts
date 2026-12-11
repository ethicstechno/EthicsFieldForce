export interface PartyDealerItem extends Record<string, unknown> {
  accountMasterId: number;
  accountName?: string;
  sourceFormId?: number;
}

export type PartyDealerRequest = Record<string, unknown>;
