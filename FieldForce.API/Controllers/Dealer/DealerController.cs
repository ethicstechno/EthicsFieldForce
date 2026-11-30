using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Dealer;
using FieldForceWeb.BLL.Gallery;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace FieldForceWeb.API.Controllers.Dealer
{
    public class DealerController : BaseController
    {
        #region Private Variable
        BLLDealerSearch bLLDealerSearch;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        public DealerController()
        {
            bLLDealerSearch = new BLLDealerSearch();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/listing")]
        public IActionResult DealerListing(int pageNo,string entryDateTime, string editDateTime)
        {
            StatusCode response = new StatusCode();
            try
            {
                #region Api Login Details Add  
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                List<LoginParameters> objData = new List<LoginParameters>
                {
                    //new LoginParameters { ParameterData = type }
                };
                string json = JsonConvert.SerializeObject(objData);
                bllAPILoginDetails.APIEntryPoint(getToken, json, "Dealer/listing");
                #endregion

                response = bLLDealerSearch.DealerListing(pageNo,entryDateTime, editDateTime);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(response);
        }
    }
}
