import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type { VehicleTypeItem, VehicleTypeRequest } from "../types/VehicleType.types";

const BASE = API_ENDPOINTS.MASTER_VEHICLE_TYPE;

export const vehicleTypeList = (sourceFormId = 0) =>
  apiRequest<ApiStatusResponse<VehicleTypeItem[]>>(
    `${BASE}/get${sourceFormId > 0 ? `?sourceFormId=${sourceFormId}` : ""}`
  );

export const vehicleTypeGetById = (id: number) =>
  apiRequest<ApiStatusResponse<VehicleTypeItem>>(`${BASE}/view/${id}`);

export const vehicleTypeInsertUpdate = (payload: VehicleTypeRequest) =>
  apiRequest<ApiStatusResponse>(`${BASE}/insertupdate`, {
    method: "POST",
    body: payload,
  });

export const vehicleTypeDelete = (id: number) =>
  apiRequest<ApiStatusResponse>(`${BASE}/delete`, {
    method: "POST",
    body: { id },
  });
