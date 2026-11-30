export interface DesignationItem extends Record<string, unknown> {
  designationID: number;
  designationName: string;
  isActive: boolean;
  dataStatus?: string;
}

export interface DesignationRequest {
  designationID: number;
  designationName: string;
  isActive: boolean;
}
