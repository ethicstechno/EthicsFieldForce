import { apiRequest } from "../../../../api/httpClient";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
export const appSettingsList = () => {
  return apiRequest<unknown>(API_ENDPOINTS.DYNAMIC_PAGE_CONTENT, {
    method: "POST",
    body: { dynamicPageId: 0 },
  });
}
