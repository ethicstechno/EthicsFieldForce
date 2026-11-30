export interface AttendanceItem extends Record<string, unknown> {
  attendanceId: number;
  userName?: string;
}

export type AttendanceRequest = Record<string, unknown>;
