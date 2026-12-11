export interface DepartmentItem extends Record<string, unknown> {
  departmentID: number;
  departmentName: string;
  isActive: boolean;
  sourceFormId?: number;
  dataStatus?: string;
}

export interface DepartmentRequest {
  departmentID: number;
  departmentName: string;
  isActive: boolean;
  sourceFormId?: number;
}
