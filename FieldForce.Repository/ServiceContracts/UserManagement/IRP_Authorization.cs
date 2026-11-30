using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.UserManagement;
using System.Data;

namespace FieldForceWeb.Repository.ServiceContracts.UserManagement
{
    public interface IRP_Authorization
    {
        DataSet GetAuthorizationsPendingCount(FixedPayloadUserId fixedPayloadUserId, string connectionString);
        List<AuthorizationApprovalLeavePendingDetails> AuthorizationApprovalLeavePendingDetails(AuthorizationDetails authorizationDetails, string connectionString);
        List<AuthorizationApprovalPendingDetails> AuthorizationApprovalPendingDetails(AuthorizationDetails authorizationDetails, string connectionString);
        public decimal AuthorizeApproveReject(AuthorizeApprove authorizeApprove, int approvalReject, decimal userId, string connectionString);
        public decimal AuthorizeLeaveApproveReject(AuthorizeApprove authorizeApprove, int approvalReject, decimal userId, string connectionString);
        List<ApprovalCountDetails> GetApprovalCount(FixedPayload fixedPayloadUserId, string connectionString);
    }
}