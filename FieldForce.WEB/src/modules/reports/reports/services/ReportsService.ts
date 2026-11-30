import { apiRequest } from "../../../../api/httpClient";

export const reportsList = async (userId = 0) => {
  try {
    const webList = await apiRequest<Record<string, unknown>[]>(`/api/Report/GetWebReports/${userId}`);
    if (Array.isArray(webList) && webList.length > 0) return webList;
  } catch {
    // fallback to mobile report list if GetWebReports is not yet deployed
  }
  return apiRequest<unknown>("/api/Report/GetReportList", {
    method: "POST",
    body: { userId },
  });
};

export const getReportParameters = (reportSetupId: number, userId = 0, reportName = "") => {
  const qs = reportName ? `?reportName=${encodeURIComponent(reportName)}` : "";
  return apiRequest<Record<string, unknown>[]>(
    `/api/Report/GetReportParameters/${reportSetupId}/${userId}${qs}`
  );
};

export const getCrystalReportPdf = (payload: Record<string, unknown>) => {
  return apiRequest<{ fileName?: string; status_cd?: number; status_msg?: string }>("/api/Report/GetReport", {
    method: "POST",
    body: payload,
  });
};

export const getReportData = async (payload: Record<string, unknown>) => {
  try {
    const webRows = await apiRequest<Record<string, unknown>[]>("/api/Report/ExecuteWebReport", {
      method: "POST",
      body: payload,
    });
    if (Array.isArray(webRows)) return webRows;
  } catch {
    // fallback
  }
  return apiRequest<Record<string, unknown>[]>("/api/Report/GetReportData", {
    method: "POST",
    body: payload,
  });
};
