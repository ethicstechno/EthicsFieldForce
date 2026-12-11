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
    public class VehicleTypeController : BaseController
    {
        #region Private Variable
        BLLVehicleType vehicleTypeMaster;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public VehicleTypeController()
        {
            vehicleTypeMaster = new BLLVehicleType();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Method

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/get")]
        public IActionResult VehicleTypeGet([FromQuery] long sourceFormId = 0)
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

            var response = vehicleTypeMaster.Search(parameterString, this.GetClaimsValue(SessionValue.connectionString.ToString()), sourceFormId);
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }
        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/insertupdate")]
        public IActionResult VehicleTypeInsertUpdate([FromBody] VehicleTypeInsertUpdate vehicleType)
        {
            #region Api Login Details Add    
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                string json = JsonConvert.SerializeObject(vehicleType);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "VehicleType/insertupdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }

            #endregion

            var response = this.vehicleTypeMaster.VehicleTypeInsertUpdate(vehicleType, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())), Helpers.Version, this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }
        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/view/{id}")]
        public IActionResult VehicleTypeView(decimal id)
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
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "VehicleType/view/{id}");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = vehicleTypeMaster.GetById(id, this.GetClaimsValue(SessionValue.connectionString.ToString()));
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
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint(getToken, json, "VehicleType/delete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            var response = vehicleTypeMaster.Delete(model.ID, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())), this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }
        #endregion

    }
}
