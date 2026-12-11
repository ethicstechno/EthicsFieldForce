import { apiRequest } from "../../../../api/httpClient";

import { API_ENDPOINTS } from "../../../../common/config/api.config";
export interface AuthorizeApproveItem {
  documentId: number;
  remarks: string;
  isApprove: boolean;
  documentName: string;
}

export const authorizationList = (userId = 0) => {
  return apiRequest<unknown>(API_ENDPOINTS.AUTHORIZATION_COUNT_GET, {
    method: "POST",
    body: { userId, parameterString: "" },
  });
};

export const getApprovalPendingDetails = (
  userMasterId: number,
  documentName: string,
  parameterString = ""
) => {
  return apiRequest<unknown>(API_ENDPOINTS.AUTHORIZATION_PENDING_DETAILS, {
    method: "POST",
    body: { userMasterId, documentName, parameterString },
  });
};

export const getApprovalLeavePendingDetails = (
  userMasterId: number,
  parameterString = ""
) => {
  return apiRequest<unknown>(API_ENDPOINTS.AUTHORIZATION_LEAVE_PENDING_DETAILS, {
    method: "POST",
    body: { userMasterId, documentName: "LeaveApplication", parameterString },
  });
};

export const authorizeApproveReject = (
  loginUserId: number,
  authorizeApprove: AuthorizeApproveItem[]
) => {
  return apiRequest<unknown>(API_ENDPOINTS.AUTHORIZATION_APPROVE_REJECT, {
    method: "POST",
    body: { loginUserId, authorizeApprove },
  });
};
