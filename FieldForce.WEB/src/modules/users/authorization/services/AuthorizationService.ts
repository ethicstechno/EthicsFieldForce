import { apiRequest } from "../../../../api/httpClient";

export interface AuthorizeApproveItem {
  documentId: number;
  remarks: string;
  isApprove: boolean;
  documentName: string;
}

export const authorizationList = (userId = 0) => {
  return apiRequest<unknown>("/api/Authorization/ApprovalCountGet", {
    method: "POST",
    body: { userId, parameterString: "" },
  });
};

export const getApprovalPendingDetails = (
  userMasterId: number,
  documentName: string,
  parameterString = ""
) => {
  return apiRequest<unknown>("/api/Authorization/ApprovalPendingDetails", {
    method: "POST",
    body: { userMasterId, documentName, parameterString },
  });
};

export const getApprovalLeavePendingDetails = (
  userMasterId: number,
  parameterString = ""
) => {
  return apiRequest<unknown>("/api/Authorization/ApprovalLeavePendingDetails", {
    method: "POST",
    body: { userMasterId, documentName: "LeaveApplication", parameterString },
  });
};

export const authorizeApproveReject = (
  loginUserId: number,
  authorizeApprove: AuthorizeApproveItem[]
) => {
  return apiRequest<unknown>("/api/Authorization/AuthorizeApproveReject", {
    method: "POST",
    body: { loginUserId, authorizeApprove },
  });
};
