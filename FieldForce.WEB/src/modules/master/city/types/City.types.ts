export interface CityItem extends Record<string, unknown> {
  cityId: number;
  cityName?: string;
}

export type CityRequest = Record<string, unknown>;
