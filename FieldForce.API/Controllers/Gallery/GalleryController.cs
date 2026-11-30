using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Gallery;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace FieldForceWeb.API.Controllers.Gallery
{
    public class GalleryController : BaseController
    {
        #region Private Variable
        BLLGallerySearch bLLGallerySearch;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        public GalleryController()
        {
            bLLGallerySearch = new BLLGallerySearch();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        
        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/listing")]
        public IActionResult GalleryListing(int type,string entryDateTime,string editDateTime)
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
                bllAPILoginDetails.APIEntryPoint(getToken, json, "Gallery/get");
                #endregion

                response = bLLGallerySearch.GalleryListing(type, entryDateTime, editDateTime);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(response);
        }
    }
}
