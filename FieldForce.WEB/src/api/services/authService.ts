import { apiRequest } from "../httpClient";
import { API_CONFIG } from "../../common/config/api.config";

export interface LoginPayload {
  userEmailId: string;
  password: string;
}

export interface ApiStatusResponse<T = unknown> {
  status_cd?: string;
  code: number;
  data: T;
  message: string;
}

export const authService = {
  login: (payload: LoginPayload) =>
    apiRequest<ApiStatusResponse>(`${API_CONFIG.apiPrefix}/user/login`, {
      method: "POST",
      body: payload,
      skipAuth: true,
    }),
};
