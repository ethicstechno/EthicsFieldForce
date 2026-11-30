using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Dashboard;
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
    public class CompanyMasterController : BaseController
    {
        #region Private Variable

        BLLDashboard bllDashboard;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion
        #region Constructor
        public CompanyMasterController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllDashboard = new BLLDashboard();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        [HttpPost]
        [Route("api/CompanyMaster/CompanyMasterGet")]
        public List<CompanyMasterList> GetCompanyMaster([FromBody] CompanyMasterGet CompanyMasterList)
        {
            //List<CompanyMasterList> myCompanyMasterList = new List<CompanyMasterList>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();
            //string[] array = new string[4];

            //array[0] = "spCompanyMasterList_Get";
            //array[1] = "@pCompanyMasterId~" + CompanyMasterList.CompanyMasterId;
            //array[2] = "@pUserId~" + CompanyMasterList.UserId;
            //array[3] = "@pParameterString~" + CompanyMasterList.ParameterString;

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            CompanyMasterList oCompanyMasterList = new CompanyMasterList();
            //            oCompanyMasterList.CompanyMasterId = Convert.ToInt64(dtData.Rows[i]["CompanyMasterId"].ToString());
            //            oCompanyMasterList.CompanyName = dtData.Rows[i]["CompanyName"].ToString();
            //            oCompanyMasterList.IsActive = Convert.ToBoolean(dtData.Rows[i]["IsActive"].ToString());
            //            myCompanyMasterList.Add(oCompanyMasterList);
            //        }
            //    }

            //}
            //return myCompanyMasterList;
            List<CompanyMasterList> myCompanyMasterList = new List<CompanyMasterList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(CompanyMasterList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/CompanyMaster/CompanyMasterGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllDashboard.SearchbyCompany(CompanyMasterList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<CompanyMasterList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<CompanyMasterList>());
        }

        //[HttpPost]
        //[Route("api/CompanyMaster/CompanyMasterInsertUpdate")]
        //public CompanyMaster CompanyMasterUpdate([FromBody] CompanyMaster companyMaster)
        //{
        //    //string folderPath = GetUserProfilePhotoPath(userProfile.Photo);
        //    //string folderPath = userProfile.Photo == "" ? "" : GetUserProfilePhotoPath(userProfile.Photo);
        //    //userProfile.Photo = folderPath;
        //    DataAccess da = new DataAccess();
        //    string[] array = new string[26];
        //    array[0] = "spCompanyMaster_InsertUpdate";
        //    array[1] = "@pCompanyMasterId~" + companyMaster.CompanyMasterId;
        //    array[2] = "@pCategoryMasterId~" + companyMaster.CategoryMasterId;
        //    array[3] = "@pAccountName~" + companyMaster.AccountName;
        //    array[4] = "@pAddress~" + companyMaster.Address;
        //    array[5] = "@pPinCode~" + companyMaster.PinCode;
        //    array[6] = "@pCityId~" + companyMaster.CityId;
        //    array[7] = "@pPhoneNo~" + companyMaster.PhoneNo;
        //    array[8] = "@pEmail~" + companyMaster.Email;
        //    array[9] = "@pContactPersonName~" + companyMaster.ContactPersonName;
        //    array[10] = "@pContactPersonPhoneNo~" + companyMaster.ContactPersonPhoneNo;
        //    array[11] = "@pContactPersonEmail~" + companyMaster.ContactPersonEmail;
        //    array[12] = "@pParentCompanyMasterId~" + companyMaster.ParentCompanyMasterId;
        //    array[13] = "@pHandledByUserId~" + companyMaster.HandledByUserId;
        //    array[14] = "@pRemarks~" + companyMaster.Remakrs;
        //    array[15] = "@pLatitude~" + companyMaster.Latitude;
        //    array[16] = "@pLongitude~" + companyMaster.Longitude;
        //    array[17] = "@pLocation~" + companyMaster.Location;
        //    array[18] = "@pUserId~" + companyMaster.UserId;
        //    array[19] = "@pDDMRegionId~" + companyMaster.DDMRegionId;
        //    array[20] = "@pDDMIndustryTypeId~" + companyMaster.DDMIndustryTypeId;
        //    array[21] = "@pDDMReferenceSourceId~" + companyMaster.DDMReferenceSourceId;
        //    array[22] = "@pFilePath1~" + companyMaster.FilePath1;
        //    array[23] = "@pFilePath2~" + companyMaster.FilePath2;
        //    array[24] = "@pFilePath3~" + companyMaster.FilePath3;
        //    array[25] = "@pFilePath4~" + companyMaster.FilePath4;

        //    string result = da.ExcNonQuery(ref array, false);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            companyMaster.Success = true;
        //            companyMaster.ReturnMessage = "Account updates successfully!";
        //            companyMaster.AccountName = companyMaster.AccountName;
        //        }
        //        else
        //        {
        //            companyMaster.Success = false;
        //            companyMaster.ReturnMessage = result;
        //            companyMaster.AccountName = companyMaster.AccountName;
        //        }
        //    }
        //    return companyMaster;
        //}


        //[HttpPost]
        //[Route("api/CompanyMaster/CompanyMasterDelete")]
        //public CompanyMasterDelete CompanyMasterDelete([FromBody] CompanyMasterDelete companyMaster)
        //{
        //    DataAccess da = new DataAccess();
        //    string[] array = new string[3];
        //    array[0] = "spCompanyMaster_Delete";
        //    array[1] = "@pCompanyMasterId~" + companyMaster.CompanyMasterId;
        //    array[2] = "@pUserId~" + companyMaster.UserId;
        //    string result = da.ExcNonQuery(ref array, false);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            companyMaster.Success = true;
        //            companyMaster.ReturnMessage = "Account Deleted Succesfully.";
        //        }
        //        else
        //        {
        //            companyMaster.Success = false;
        //            companyMaster.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return companyMaster;
        //}       
    }
}
