using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.UserManagement;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.UserManagement;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace FieldForceWeb.API.Controllers.UserManagement
{
    public class UserRoleController : BaseController
    {
        #region Private Variable
        BLLUserRole userRoleMaster;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public UserRoleController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            userRoleMaster = new BLLUserRole();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Method

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/get")]
        public IActionResult UserRoleGet()
        {
            string parameterString = "";

            #region Api Login Details Add
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                List<LoginParameters> objData = new List<LoginParameters>();
                LoginParameters crntPara = new LoginParameters();
                crntPara.ParameterData = parameterString;
                objData.Add(crntPara);
                string json = JsonConvert.SerializeObject(objData);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "UserRole/get");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = userRoleMaster.Search(parameterString, this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/view/{id}")]
        public IActionResult UserRoleView(decimal id)
        {
            #region Api Login Details Add
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                List<LoginParameters> objData = new List<LoginParameters>();
                LoginParameters crntPara = new LoginParameters();
                crntPara.ParameterData = id.ToString();
                objData.Add(crntPara);
                string json = JsonConvert.SerializeObject(objData);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "UserRole/view/{id}");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = userRoleMaster.GetById(id, this.GetClaimsValue(SessionValue.connectionString.ToString()), id == 0);
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/insertupdate")]
        public IActionResult UserRoleInsertUpdate([FromBody] UserRoleInsertUpdate userRole)
        {
            #region Api Login Details Add
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                string json = JsonConvert.SerializeObject(userRole);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "UserRole/insertupdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = userRoleMaster.UserRoleInsertUpdate(
                userRole,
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
            #region Api Login Details Add
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                string json = JsonConvert.SerializeObject(model);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "UserRole/delete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = userRoleMaster.Delete(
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
