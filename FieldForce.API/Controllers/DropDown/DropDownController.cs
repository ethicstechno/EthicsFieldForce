using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.DropDown;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.DropDown;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.DropDown
{
    public class DropDownController : BaseController
    {
        #region Private Variable

        BLLDropdown bllDropdown;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion

        #region Constructor
        public DropDownController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            bllDropdown = new BLLDropdown();
            bllAPILoginDetails = new BLLAPILoginDetails();
            Helpers.hostingEnvironment = hostingEnvironment;

        }

        #endregion

        #region HttpGet Method

        [HttpGet]
        [Route(Helpers.APIPrefix + "dropdownmasterdetails/get")]
        public IActionResult DropdownMasterDetailsGet(string dropdownName, string parameterString)
        {
            dropdownName = (string.IsNullOrEmpty(dropdownName) ? "" : dropdownName);
            parameterString = (string.IsNullOrEmpty(parameterString) ? "" : parameterString);
            var result = bllDropdown.DropdownMasterDetailsGet(dropdownName.ToString(), parameterString);
            if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
            {
                return Ok(result.Data);
            }
            return Ok(new List<DropdownMasterDetails>());
        }

        [HttpPost]
        [Route("api/DropDown/GetProductSearchListGet")]
        public ProductSearchList ProductSearchListGet([FromBody] FixedPayload productSearchList)
        {
            List<ProductSearchList> myProductSearchList = new List<ProductSearchList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(productSearchList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/DropDown/GetProductSearchListGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var result = bllDropdown.GetProductSearchListGet(productSearchList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as ProductSearchList);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new ProductSearchList());
        }

        #endregion
    }
}
