export interface MapRouteItem extends Record<string, unknown> {
  userLocationId: number;
  location?: string;
}

export type MapRouteRequest = Record<string, unknown>;
