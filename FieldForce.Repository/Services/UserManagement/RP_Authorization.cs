using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.UserManagement;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using System.Collections;
using System.Data;

namespace FieldForceWeb.Repository.Services.UserManagement
{
    public class RP_Authorization : IRP_Authorization
    {
        #region Private Members
        private readonly SqlDbConnection context;
        #endregion

        #region Constructors
        public RP_Authorization()
        {
            context = new SqlDbConnection();
        }

        public RP_Authorization(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Methods
        public DataSet GetAuthorizationsPendingCount(FixedPayloadUserId fixedPayloadUserId, string connectionString)
        {
            DataSet dsAuthorizationPendingCoun = new DataSet();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAuthorizationCountGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", fixedPayloadUserId.UserId);
                context.FillDataSet(connectionString, dsAuthorizationPendingCoun, parameter);
                return dsAuthorizationPendingCoun;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return dsAuthorizationPendingCoun;
        }

        public List<ApprovalCountDetails> GetApprovalCount(FixedPayload fixedPayloadUserId, string connectionString)
        {
            DataTable dsAuthorizationPendingCoun = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spApprovalCountGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", fixedPayloadUserId.UserId);
                parameter.AddParam("@pParameterString", fixedPayloadUserId.ParameterString);
                context.FillDataTable(connectionString, dsAuthorizationPendingCoun, parameter);
                return dsAuthorizationPendingCoun.ConvertToList<ApprovalCountDetails>();                
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<ApprovalCountDetails>();
        }

        public List<AuthorizationApprovalLeavePendingDetails> AuthorizationApprovalLeavePendingDetails(AuthorizationDetails authorizationDetails, string connectionString)
        {
            DataTable dtApprovalDetails = new DataTable();

            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApprovalPendingGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", authorizationDetails.UserMasterId);
                parameter.AddParam("@pParameterString", authorizationDetails.ParameterString);
                context.FillDataTable(connectionString, dtApprovalDetails, parameter);
                return dtApprovalDetails.ConvertToList<AuthorizationApprovalLeavePendingDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<AuthorizationApprovalLeavePendingDetails>();
        }

        public List<AuthorizationApprovalPendingDetails> AuthorizationApprovalPendingDetails(AuthorizationDetails authorizationDetails, string connectionString)
        {
            DataTable dtApprovalDetails = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsers_GetAuthorizeToApprove";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", authorizationDetails.UserMasterId);
                parameter.AddParam("@pDocumentName", authorizationDetails.DocumentName);
                parameter.AddParam("@pParameterString", authorizationDetails.ParameterString);
                context.FillDataTable(connectionString, dtApprovalDetails, parameter);
                return dtApprovalDetails.ConvertToList<AuthorizationApprovalPendingDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<AuthorizationApprovalPendingDetails>();
        }
        public decimal AuthorizeApproveReject(AuthorizeApprove authorizeApprove, int approvalReject, decimal userId, string connectionString)
        {
            decimal Id = 0;
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAuthorizationApprovalReject";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDocumentId", authorizeApprove.DocumentId);
                parameter.AddParam("@pUserId", userId);
                parameter.AddParam("@pRemarks", authorizeApprove.Remarks);
                parameter.AddParam("@pDocumentName", authorizeApprove.DocumentName);
                parameter.AddParam("@pApprovalReject", approvalReject);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                return authorizeApprove.DocumentId;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return Id;
        }
        public decimal AuthorizeLeaveApproveReject(AuthorizeApprove authorizeApprove, int approvalReject, decimal userId, string connectionString)
        {
            decimal Id = 0;
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApplication_Approval";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeaveApplicationId", authorizeApprove.DocumentId);
                parameter.AddParam("@pUserId", userId);
                parameter.AddParam("@pApprovalRemarks", authorizeApprove.Remarks);
               // parameter.AddParam("@pDocumentName", authorizeApprove.DocumentName);
                parameter.AddParam("@pLeaveApprovalStatus", approvalReject);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                return authorizeApprove.DocumentId;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return Id;
        }
        #endregion
    }
}