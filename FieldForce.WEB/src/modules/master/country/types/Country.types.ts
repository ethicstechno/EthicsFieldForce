export interface CountryItem extends Record<string, unknown> {
  countryId: number;
  countryName?: string;
}

export type CountryRequest = Record<string, unknown>;
