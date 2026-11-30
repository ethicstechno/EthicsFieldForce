using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Dashboard;
using FieldForceWeb.BLL.UserManagement;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.UserManagement;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.Master
{
    public class AuthorizationController : BaseController
    {
        #region Private Members       
        BLLAuthorization bllAuthorization;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public AuthorizationController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllAuthorization = new BLLAuthorization();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        [HttpPost]
        [Route("api/Authorization/ApprovalCountGet")]
        public List<ApprovalCountDetails> GetApprovalCount([FromBody] FixedPayload fixedPayloadUserId)
        {            
            List<ApprovalCountDetails> myBranchMasterList = new List<ApprovalCountDetails>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(fixedPayloadUserId);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Authorization/ApprovalCountGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var result = bllAuthorization.GetApprovalCount(fixedPayloadUserId);
                if (result != null && result.Count > 0)
                {
                    return result;
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<ApprovalCountDetails>());
        }

        [HttpPost]
        [Route("api/Authorization/ApprovalPendingDetails")]
        public IActionResult ApprovalPendingDetails([FromBody] AuthorizationDetails request)
        {
            var req = request ?? new AuthorizationDetails();
            req.ParameterString ??= string.Empty;
            var result = bllAuthorization.AuthorizationApprovalPendingDetails(req);
            return Ok(result);
        }

        [HttpPost]
        [Route("api/Authorization/ApprovalLeavePendingDetails")]
        public IActionResult ApprovalLeavePendingDetails([FromBody] AuthorizationDetails request)
        {
            var req = request ?? new AuthorizationDetails();
            req.ParameterString ??= string.Empty;
            var result = bllAuthorization.AuthorizationApprovalLeavePendingDetails(req);
            return Ok(result);
        }

        [HttpPost]
        [Route("api/Authorization/AuthorizeApproveReject")]
        public AuthorizeApproveResponse AuthorizeApproveReject([FromBody] ApproveForAuthorize authorizeApproval)
        {
            AuthorizeApproveResponse myBranchMasterList = new AuthorizeApproveResponse();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(authorizeApproval);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Authorization/AuthorizeApproveReject");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                decimal userId = 0;

                var result = bllAuthorization.AuthorizeApproveReject(authorizeApproval.AuthorizeApprove, authorizeApproval.loginUserId);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as AuthorizeApproveResponse);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new AuthorizeApproveResponse());
        }

    }
}
