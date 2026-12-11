import { apiRequest } from "../../../../api/httpClient";
import type { ControlModeRequest } from "../types/ControlMode.types";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
export const controlModeList = (sourceFormId = 0) => 
  apiRequest<unknown>(
    `${API_ENDPOINTS.MASTER_CONTROL_MODE_GET}${sourceFormId > 0 ? `?sourceFormId=${sourceFormId}` : ""}`
  );

export const controlModeGetById = (id: number) =>
  apiRequest<unknown>(`${API_ENDPOINTS.MASTER_CONTROL_MODE_VIEW}/${id}`);

export const controlModeInsertUpdate = (payload: ControlModeRequest) =>
  apiRequest<unknown>(API_ENDPOINTS.MASTER_CONTROL_MODE_SAVE, {
    method: "POST",
    body: payload,
  });

export const controlModeDelete = (id: number) =>
  apiRequest<unknown>(API_ENDPOINTS.MASTER_CONTROL_MODE_DELETE, {
    method: "POST",
    body: { id },
  });
