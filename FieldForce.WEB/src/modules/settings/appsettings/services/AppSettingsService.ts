import { apiRequest } from "../../../../api/httpClient";

export const appSettingsList = () => {
  return apiRequest<unknown>("/api/DynamicPage/GetDynamicPageContent", {
    method: "POST",
    body: { dynamicPageId: 0 },
  });
}
