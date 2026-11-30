using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Masters;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.Master
{
    public class CategoryMasterController : BaseController
    {
        #region Private Variable

        BLLAPILoginDetails bllAPILoginDetails;
        BLLCategoryMaster bLLCategoryMaster;

        #endregion

        #region Constructor
        public CategoryMasterController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllAPILoginDetails = new BLLAPILoginDetails();
            bLLCategoryMaster = new BLLCategoryMaster();
        }
        #endregion

        [HttpPost]
        [Route("api/CategoryMaster/GetCategoryMasterList")]
        public List<CategoryMaster> GetCategoryMasterList([FromBody] CategoryMasterGet categoryMaster)
        {
            List<CategoryMaster> myCategoryMasterList = new List<CategoryMaster>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(categoryMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/CategoryMaster/GetCategoryMasterList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bLLCategoryMaster.GetCategoryMasterList(categoryMaster);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<CategoryMaster>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<CategoryMaster>());

            List<CompanyMasterList> myCompanyMasterList = new List<CompanyMasterList>();
        }

    }
}
