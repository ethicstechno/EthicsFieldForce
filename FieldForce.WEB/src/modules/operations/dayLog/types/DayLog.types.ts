export interface DayLogModel {
  dayLogId: number;
  userMasterId: number;
  logDate: string;
  isDayEnd: boolean;
  startDateTime?: string | null;
  startGeoLatitude?: number | null;
  startGeoLongitude?: number | null;
  startGeoAddress?: string | null;
  startSelfiePhotoFilePath?: string | null;
  travelModeId?: number | null;
  startReading?: number | null;
  startReadingPhotoPath?: string | null;
  startRemarks?: string | null;
  endDateTime?: string | null;
  endGeoLatitude?: number | null;
  endGeoLongitude?: number | null;
  endGeoAddress?: string | null;
  endSelfiePhotoFilePath?: string | null;
  endReading?: number | null;
  endReadingPhotoPath?: string | null;
  endRemarks?: string | null;
  workingMinutes?: number | null;
  totalReadingDifferenceKM?: number | null;
  totalMapDistanceKM?: number | null;
  clientId?: number | null;
  sourceFormId?: number | null;
  isActive: boolean;
  isDeleted: boolean;
  dayStatus?: number | null;
  createdByUserMasterId: number;
  createdDateTime?: string | null;
  createdDeviceId?: string | null;
  createdAppVersion?: string | null;
  updatedByUserMasterId?: number | null;
  updatedDateTime?: string | null;
  updatedDeviceId?: string | null;
  updatedAppVersion?: string | null;
  lastGeoLatitude?: number | null;
  lastGeoLongitude?: number | null;
  lastGeoAddress?: string | null;
}

export interface DayLogStatusResponse {
  hasPunchedIn: boolean;
  isDayEnd: boolean;
  dayLog: DayLogModel | null;
}

export interface DayLogMonthEntry {
  day: number;
  logDate: string;
  dayLogId: number;
  isDayEnd: boolean;
  startDateTime?: string | null;
  endDateTime?: string | null;
  workingMinutes?: number | null;
  totalMapDistanceKM?: number | null;
  dayStatus: number | null;
}

export interface TravelModeOption {
  vehicleTypeId?: number;
  vehicleTypeName?: string;
  travelModeId?: number;
  travelModeName?: string;
}

export interface DayLogApiResponse<T> {
  code: number;
  message: string;
  data: T;
}
