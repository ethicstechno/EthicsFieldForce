import { apiRequest } from "../../../../api/httpClient";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import type { LiveLocationMapResponse } from "../types/LiveLocation.types";

export const liveLocationList = (userId = 0) => {
  return apiRequest<unknown>(API_ENDPOINTS.ATTENDANCE_USERS_LAST_LOCATION, {
    method: "POST",
    body: { userId },
  });
};

export const getLiveLocationData = (userId = 0) => {
  return apiRequest<ApiStatusResponse<LiveLocationMapResponse>>(
    `${API_ENDPOINTS.LIVE_LOCATION_DATA}?userId=${encodeURIComponent(userId)}`
  );
};
