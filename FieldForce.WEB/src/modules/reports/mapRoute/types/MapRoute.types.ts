export interface MapRouteUser {
  userId: number;
  userName: string;
  personalMobileNo?: string;
}

export interface MapRoutePoint {
  userId: number;
  userName: string;
  locationType: "PunchIn" | "TripStart" | "Visit" | "Intermediate" | "TripEnd" | "PunchOut" | string;
  latitude: number;
  longitude: number;
  location: string;
  locationTime: string;
  tripDate: string;
  eventDateTime?: string | null;
  title: string;
  mapKM: number;
  readingKM: number;
}

export interface MapRouteDaySummary {
  userId: number;
  userName: string;
  personalMobileNo: string;
  attendanceStatus: string;
  workingHours: string;
  travelTime: string;
  mapKM: number;
  readingKM: number;
  visitCount: number;
  inquiryCount: number;
  orderCount: number;
  startMeterReading: number;
  endMeterReading: number;
  startMeterReadingPhoto: string;
  endMeterReadingPhoto: string;
  phoneModelNo: string;
  lastBatteryPercentage: string;
  imeiNumber: string;
  phoneBrandName: string;
  phoneOSVersion: string;
}

export interface MapRouteItem extends Record<string, unknown> {
  userLocationId: number;
  location?: string;
}

export type MapRouteRequest = Record<string, unknown>;
