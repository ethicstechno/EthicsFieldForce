export interface LeaveApplicationItem extends Record<string, unknown> {
  leaveApplicationId: number;
  leaveTypeName?: string;
}

export type LeaveApplicationRequest = Record<string, unknown>;
