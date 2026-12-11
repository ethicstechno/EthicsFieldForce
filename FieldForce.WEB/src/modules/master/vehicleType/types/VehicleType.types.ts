export interface VehicleTypeItem extends Record<string, unknown> {
  vehicleTypeID: number;
  vehicleTypeName: string;
  isActive: boolean;
  sourceFormId?: number;
  dataStatus?: string;
}

export interface VehicleTypeRequest {
  vehicleTypeID: number;
  vehicleTypeName: string;
  isActive: boolean;
  sourceFormId?: number;
}
