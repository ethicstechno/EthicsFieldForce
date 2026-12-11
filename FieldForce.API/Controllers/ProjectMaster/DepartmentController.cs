using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.ProjectMaster;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.ProjectMaster;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace FieldForceWeb.API.Controllers.ProjectMaster
{
    public class DepartmentController : BaseController
    {
        #region Private Variable
        BLLDepartment departmentMaster;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public DepartmentController()
        {
            departmentMaster = new BLLDepartment();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Method

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/get")]
        public IActionResult DepartmentGet([FromQuery] long sourceFormId = 0)
        {
            string parameterString = "";
            parameterString = (string.IsNullOrEmpty(parameterString) ? "" : parameterString.Trim());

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
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "Hooby/get");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = departmentMaster.Search(parameterString, this.GetClaimsValue(SessionValue.connectionString.ToString()), sourceFormId);
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }
        
        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/insertupdate")]
        public IActionResult DepartmentInsertUpdate([FromBody] DepartmentInsertUpdate department)
        {
            #region Api Login Details Add    
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                string json = JsonConvert.SerializeObject(department);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "Department/insertupdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }

            #endregion

            var response = this.departmentMaster.DepartmentInsertUpdate(department, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())), Helpers.Version, this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }
        
        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/view/{id}")]
        public IActionResult DepartmentView(decimal id)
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
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "Department/view/{id}");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = departmentMaster.GetById(id, this.GetClaimsValue(SessionValue.connectionString.ToString()));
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
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "Department/delete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = departmentMaster.Delete(model.ID, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())), this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        #endregion

    }
}
