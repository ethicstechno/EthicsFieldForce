using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.CatalogueDetails;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Customer;
using FieldForceWeb.BLL.Master;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;
using Newtonsoft.Json;

namespace FieldForceWeb.API.Controllers.CatalogueDetails
{
    public class CatalogueController : BaseController
    {
        #region Private Variable
        BLLCatalogueSearch bLLCatalogueSearch;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        //public CatalogueController()
        //{
        //    bLLCatalogueSearch = new BLLCatalogueSearch();
        //    bllAPILoginDetails = new BLLAPILoginDetails();
        //}
        public CatalogueController() 
        {
            bLLCatalogueSearch = new BLLCatalogueSearch();
            bllAPILoginDetails = new BLLAPILoginDetails();

        }
        #endregion

        #region Public Methods
        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/get")]
        public IActionResult Cataloguesearch(string searchCriteria)
        {
            StatusCode response = new StatusCode();
            try
            {
                #region Api Login Details Add  
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                List<LoginParameters> objData = new List<LoginParameters>
                {
                    new LoginParameters { ParameterData = searchCriteria }
                };
                string json = JsonConvert.SerializeObject(objData);
                bllAPILoginDetails.APIEntryPoint(getToken, json, "Catalogue/get");
                #endregion

                response = bLLCatalogueSearch.CatalogueSearch(searchCriteria);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(response);
        }
        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/listing")]
        public IActionResult CatalogueListing(int type ,long userMasterId , string paramtereString)
        {
            StatusCode response = new StatusCode();
            try
            {
                #region Api Login Details Add  
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                List<LoginParameters> objData = new List<LoginParameters>
                {
                    new LoginParameters { ParameterData = paramtereString }
                };
                string json = JsonConvert.SerializeObject(objData);
                bllAPILoginDetails.APIEntryPoint(getToken, json, "Catalogue/get");
                #endregion

                response = bLLCatalogueSearch.CatalogueListing(type , userMasterId , paramtereString);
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
