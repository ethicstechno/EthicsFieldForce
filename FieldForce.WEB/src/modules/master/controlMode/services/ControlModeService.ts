import { apiRequest } from "../../../../api/httpClient";
import type { ControlModeRequest } from "../types/ControlMode.types";

export const controlModeList = () => 
  apiRequest<unknown>("/api/v1/ControlMode/get");

export const controlModeGetById = (id: number) =>
  apiRequest<unknown>(`/api/v1/ControlMode/view/${id}`);

export const controlModeInsertUpdate = (payload: ControlModeRequest) =>
  apiRequest<unknown>("/api/v1/ControlMode/insertupdate", {
    method: "POST",
    body: payload,
  });

export const controlModeDelete = (id: number) =>
  apiRequest<unknown>("/api/v1/ControlMode/delete", {
    method: "POST",
    body: { id },
  });
