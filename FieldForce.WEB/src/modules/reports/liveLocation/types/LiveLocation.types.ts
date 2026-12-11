export type LiveLocationStatusFilter = "ALL" | "PunchIn" | "PunchOut";

export interface LiveLocationMapItem {
  userId: number;
  userName: string;
  personalMobileNo: string;
  latitude: number;
  longitude: number;
  location: string;
  locationType: "PunchIn" | "PunchOut" | string;
  locationTime: string;
  tripDate: string;
  eventDateTime?: string | null;
}

export interface LiveLocationMapResponse {
  items: LiveLocationMapItem[];
  totalCount: number;
  punchInCount: number;
  punchOutCount: number;
  googleApiKey?: string;
}

export interface LiveLocationItem extends Record<string, unknown> {
  userId: number;
  lastSyncLocation?: string;
}

export type LiveLocationRequest = Record<string, unknown>;
