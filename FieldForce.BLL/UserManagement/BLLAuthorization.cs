using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.UserManagement;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using FieldForceWeb.Repository.Services.UserManagement;
using System.Data;
using System.Net;

namespace FieldForceWeb.BLL.UserManagement
{
    public class BLLAuthorization
    {
        #region Private Members
        IRP_Authorization rp_Authorization;
        private readonly string connectionString = Helpers.ConnectionString;
        #endregion

        #region Constructors
        public BLLAuthorization()
        {
            rp_Authorization = new RP_Authorization();
        }
        public BLLAuthorization(SqlDbConnection context)
        {
            rp_Authorization = new RP_Authorization(context);
        }
        #endregion

        #region Public Methods
        public List<ApprovalCountDetails> GetApprovalCount(FixedPayload fixedPayloadUserId)
        {
            List<ApprovalCountDetails> lstApproval = new List<ApprovalCountDetails>();
            try
            {
                lstApproval = rp_Authorization.GetApprovalCount(fixedPayloadUserId, connectionString);                
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);                
            }
            return lstApproval;
        }
        public StatusCode GetAuthorizationsPendingCount(FixedPayloadUserId fixedPayloadUserId)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                DataSet status = rp_Authorization.GetAuthorizationsPendingCount(fixedPayloadUserId, connectionString);
                //List<ApprovalCountDetails> GetApprovalCount(FixedPayload fixedPayloadUserId, string connectionString)
                if (status != null && status.Tables.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = status;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }
            return statusCode;
        }
       

        public StatusCode AuthorizationApprovalLeavePendingDetails(AuthorizationDetails authorizationDetails)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Authorization.AuthorizationApprovalLeavePendingDetails(authorizationDetails, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }
            return statusCode;
        }

        public StatusCode AuthorizationApprovalPendingDetails(AuthorizationDetails authorizationDetails)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Authorization.AuthorizationApprovalPendingDetails(authorizationDetails, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }
            return statusCode;
        }
        public StatusCode AuthorizeApproveReject(List<AuthorizeApprove> authorizeApproves, decimal userId)
        {
            AuthorizeApproveResponse approveResponse = new AuthorizeApproveResponse();
            StatusCode statusCode = new StatusCode();
            SqlDbConnection context = new SqlDbConnection();
            try
            {
                rp_Authorization = new RP_Authorization(context);
                context.BeginTransaction(Helpers.ConnectionString, IsolationLevel.Serializable);
                for (int rows = 0; rows < authorizeApproves.Count; rows++)
                {
                    int approvalReject = 0;
                    decimal loginUserId = 0;
                    if (authorizeApproves[rows].IsApprove)
                    {
                        approvalReject = 1;
                    }
                    else
                    {
                        approvalReject = 2;
                    }
                    loginUserId = userId;                    
                    rp_Authorization.AuthorizeApproveReject(authorizeApproves[rows], approvalReject, userId, connectionString);
                }
                statusCode.Code = (int)HttpStatusCode.OK;
                approveResponse.Success = true;
                approveResponse.ReturnMessage = "Authorize Approve / Reject SuccessFully";
                statusCode.Data = approveResponse;
                context.CommitTransaction();
            }
            catch (Exception ex)
            {
                context.RollbackTransaction();
                approveResponse.Success = false;
                approveResponse.ReturnMessage = ex.Message.ToString();
                statusCode.Data = approveResponse;
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        public StatusCode AuthorizeLeaveApproveReject(List<AuthorizeApprove> authorizeApproves, decimal userId)
        {
            AuthorizeApproveResponse approveResponse = new AuthorizeApproveResponse();
            StatusCode statusCode = new StatusCode();
            SqlDbConnection context = new SqlDbConnection();
            try
            {
                rp_Authorization = new RP_Authorization(context);
                context.BeginTransaction(Helpers.ConnectionString, IsolationLevel.Serializable);
                for (int rows = 0; rows < authorizeApproves.Count; rows++)
                {
                    int approvalReject = 0;
                    decimal loginUserId = 0;
                    if (authorizeApproves[rows].IsApprove)
                    {
                        approvalReject = 2;
                    }
                    else
                    {
                        approvalReject = 3;
                    }
                    loginUserId = userId;
                    rp_Authorization.AuthorizeLeaveApproveReject(authorizeApproves[rows], approvalReject, userId, connectionString);
                }
                statusCode.Code = (int)HttpStatusCode.OK;
                approveResponse.Success = true;
                approveResponse.ReturnMessage = "Authorize Approve / Reject SuccessFully";
                statusCode.Data = approveResponse;
                context.CommitTransaction();
            }
            catch (Exception ex)
            {
                context.RollbackTransaction();
                approveResponse.Success = false;
                approveResponse.ReturnMessage = ex.Message.ToString();
                statusCode.Data = approveResponse;
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        #endregion
    }
}