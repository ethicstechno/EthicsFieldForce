export interface DepartmentItem extends Record<string, unknown> {
  departmentID: number;
  departmentName: string;
  isActive: boolean;
  dataStatus?: string;
}

export interface DepartmentRequest {
  departmentID: number;
  departmentName: string;
  isActive: boolean;
}
