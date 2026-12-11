export interface CountryItem extends Record<string, unknown> {
  countryId: number;
  countryName?: string;
  sourceFormId?: number;
}

export type CountryRequest = Record<string, unknown>;
