import { apiRequest } from "../../../../api/httpClient";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
export const reportsList = async (userId = 0) => {
  try {
    const webList = await apiRequest<Record<string, unknown>[]>(`${API_ENDPOINTS.REPORT_WEB_LIST}/${userId}`);
    if (Array.isArray(webList) && webList.length > 0) return webList;
  } catch {
    // fallback to mobile report list if GetWebReports is not yet deployed
  }
  return apiRequest<unknown>(API_ENDPOINTS.REPORT_LIST, {
    method: "POST",
    body: { userId },
  });
};

export const getReportParameters = (reportSetupId: number, userId = 0, reportName = "") => {
  const qs = reportName ? `?reportName=${encodeURIComponent(reportName)}` : "";
  return apiRequest<Record<string, unknown>[]>(
    `${API_ENDPOINTS.REPORT_PARAMETERS}/${reportSetupId}/${userId}${qs}`
  );
};

export const getCrystalReportPdf = (payload: Record<string, unknown>) => {
  return apiRequest<{ fileName?: string; status_cd?: number; status_msg?: string }>(API_ENDPOINTS.REPORT_GENERATE, {
    method: "POST",
    body: payload,
  });
};

export const getReportData = async (payload: Record<string, unknown>) => {
  try {
    const webRows = await apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.REPORT_EXECUTE_WEB, {
      method: "POST",
      body: payload,
    });
    if (Array.isArray(webRows)) return webRows;
  } catch {
    // fallback
  }
  return apiRequest<Record<string, unknown>[]>(API_ENDPOINTS.REPORT_DATA, {
    method: "POST",
    body: payload,
  });
};
