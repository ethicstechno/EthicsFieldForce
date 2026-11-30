using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Master;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace FieldForceWeb.API.Controllers.Master
{
    public class LeadController : BaseController
    {
        #region Private Variable

        BLLLead bllLead;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion

        #region Constructor
        public LeadController()
        {
            bllLead = new BLLLead();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }

        #endregion

        #region Public Method

        [AuthorizeAPI]
        [HttpPost]
        [Route("api/Lead/LeadInsertUpdate")]
        public LeadInsertUpdate LeadInsertUpdate([FromBody] LeadInsertUpdate lead)
        {
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(lead);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Lead/LeadInsertUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllLead.LeadInsertUpdate(lead, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())));
                if (result != null && result.Data != null)
                {
                    return (result.Data as LeadInsertUpdate);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return lead;
        }

        [AuthorizeAPI]
        [HttpGet]
        [Route("api/Lead/listingapi")]
        public IActionResult LeadListing( long userMasterId)
        {
            StatusCode response = new StatusCode();
            try
            {
                #region Api Login Details Add  
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                List<LoginParameters> objData = new List<LoginParameters>
                {
                    new LoginParameters { ParameterData =Convert.ToString(userMasterId)}
                };
                string json = JsonConvert.SerializeObject(objData);
                bllAPILoginDetails.APIEntryPoint(getToken, json, "Lead/listingapi");
                #endregion

                response = bllLead.LeadListing( userMasterId);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(response);
        }
        #endregion
    }
}
