export interface LeaveApplicationItem extends Record<string, unknown> {
  leaveApplicationId: number;
  leaveTypeName?: string;
  sourceFormId?: number;
}

export type LeaveApplicationRequest = Record<string, unknown>;
