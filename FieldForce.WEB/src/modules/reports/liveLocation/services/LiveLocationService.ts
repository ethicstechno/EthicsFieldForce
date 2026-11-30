import { apiRequest } from "../../../../api/httpClient";

export const liveLocationList = (userId = 0) => {
  return apiRequest<unknown>("/api/Attendance/GetUsersLastSyncLocation", {
    method: "POST",
    body: { userId },
  });
}
