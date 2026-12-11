import { apiRequest } from "../../../../api/httpClient";
import type { ApiStatusResponse } from "../../../../api/services/authService";
import { API_ENDPOINTS } from "../../../../common/config/api.config";
import type { GlobalSearchResult } from "../types/GlobalSearch.types";

export const globalSearchApi = (query: string, userMasterId = 0, limit = 5) => {
  return apiRequest<ApiStatusResponse<GlobalSearchResult[]>>(
    `${API_ENDPOINTS.GLOBAL_SEARCH}?q=${encodeURIComponent(query)}&userMasterId=${encodeURIComponent(userMasterId)}&limit=${encodeURIComponent(limit)}`
  );
};
