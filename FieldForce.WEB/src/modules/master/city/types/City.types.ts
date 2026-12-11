export interface CityItem extends Record<string, unknown> {
  cityId: number;
  cityName?: string;
  sourceFormId?: number;
}

export type CityRequest = Record<string, unknown>;
