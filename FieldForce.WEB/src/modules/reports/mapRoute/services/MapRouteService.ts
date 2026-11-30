import { apiRequest } from "../../../../api/httpClient";

function fmtDate(d: Date): string {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function getDateBounds() {
  const now = new Date();
  return {
    today: fmtDate(now),
    firstOfMonth: fmtDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    endOfMonth: fmtDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
}

export const mapRouteList = (userId = 0) => {
  const { today } = getDateBounds();
  return apiRequest<unknown>("/api/Attendance/GetUserLocationList", {
    method: "POST",
    body: { userId, fromDate: today, toDate: today },
  });
}
