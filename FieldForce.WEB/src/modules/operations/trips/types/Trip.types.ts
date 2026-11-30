export interface TripItem extends Record<string, unknown> {
  tripId: number;
  vehicleTypeName?: string;
}

export type TripRequest = Record<string, unknown>;
