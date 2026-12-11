using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Users;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace FieldForceWeb.API.Controllers.UserManagement
{
    public class UsersController : BaseController
    {
        #region Private Variable
        BLLUsers bllUsers;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public UsersController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            bllUsers = new BLLUsers();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Method

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/get")]
        public IActionResult UsersGet([FromQuery] long sourceFormId = 0)
        {
            string parameterString = "";

            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = (getToken ?? "").Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                List<LoginParameters> objData = new List<LoginParameters>();
                objData.Add(new LoginParameters { ParameterData = parameterString });
                bllAPILoginDetails.APIEntryPoint(getToken, JsonConvert.SerializeObject(objData), "Users/get");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }

            var response = bllUsers.Search(parameterString, this.GetClaimsValue(SessionValue.connectionString.ToString()), sourceFormId);
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/view/{id}")]
        public IActionResult UsersView(decimal id)
        {
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = (getToken ?? "").Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                List<LoginParameters> objData = new List<LoginParameters>();
                objData.Add(new LoginParameters { ParameterData = id.ToString() });
                bllAPILoginDetails.APIEntryPoint(getToken, JsonConvert.SerializeObject(objData), "Users/view/{id}");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }

            var response = bllUsers.GetById(id, this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/insertupdate")]
        public IActionResult UsersInsertUpdate([FromBody] FieldForceWeb.Model.Users.Users? users)
        {
            if (users == null)
            {
                return BadRequest(new StatusCode { Code = 400, Message = "Invalid user payload." });
            }

            users.Photo ??= string.Empty;
            users.MiddleName ??= string.Empty;
            users.EmployeeId ??= string.Empty;
            users.ERPEmployeeId ??= string.Empty;
            users.Password ??= string.Empty;
            users.IMEINumber ??= string.Empty;
            users.PhotoAttachmentFileName ??= string.Empty;
            users.UserName ??= string.Empty;
            users.RoleName ??= string.Empty;
            users.ReportingToName ??= string.Empty;
            users.DataStatus ??= string.Empty;
            users.CreateBy ??= string.Empty;
            users.CreateDateTime ??= string.Empty;
            users.LastLoginDateTime ??= string.Empty;

            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = (getToken ?? "").Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                bllAPILoginDetails.APIEntryPoint(getToken, JsonConvert.SerializeObject(users), "Users/insertupdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }

            var response = bllUsers.UsersInsertUpdate(
                users,
                Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())),
                Helpers.Version,
                this.GetClaimsValue(SessionValue.connectionString.ToString())
            );
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/delete")]
        public IActionResult Delete([FromBody] PassId model)
        {
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = (getToken ?? "").Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                bllAPILoginDetails.APIEntryPoint(getToken, JsonConvert.SerializeObject(model), "Users/delete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }

            var response = bllUsers.Delete(
                model.ID,
                Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())),
                this.GetClaimsValue(SessionValue.connectionString.ToString())
            );
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        #endregion
    }
}
