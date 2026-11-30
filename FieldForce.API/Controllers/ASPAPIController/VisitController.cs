using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Hosting.Internal;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.IO;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class VisitController : BaseController
    {
        #region Private Variable

        BLLVisit bllVisit;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion

        #region Constructor
        public VisitController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllVisit = new BLLVisit();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        [HttpPost]
        [Route("api/Visit/VisitInsertUpdate")]
        public VisitMasterInsertUpdate VisitInsertUpdate([FromBody] VisitMasterInsertUpdate visitMaster)
        {
            if (visitMaster == null)
            {
                visitMaster = new VisitMasterInsertUpdate();
                visitMaster.ReturnMessage = "Internal Error - Mismatched Payload type";
                visitMaster.Success = false;
                return visitMaster;
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visitMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/VisitInsertUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                visitMaster.NextVisitDateTime = visitMaster.NextVisitDateTime.ToDateConvertYYYYMMDDHHmmss();
                StatusCode result = bllVisit.VisitInsertUpdate(visitMaster);
                if (result != null && result.Data != null)
                {
                    return (result.Data as VisitMasterInsertUpdate);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return visitMaster;
        }

        [HttpPost]
        [Route("api/Visit/GetVisit")]
        public List<Visit> GetVisit([FromBody] VisitGetList visit)
        {
            if (visit == null)
            {
                visit = new VisitGetList();
            }
            List<Visit> myVisitList = new List<Visit>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visit);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/GetVisit");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                visit.StartDate = visit.StartDate.ToDateConvertYYYYMMDD();
                visit.EndDate = visit.EndDate.ToDateConvertYYYYMMDD();
                var result = bllVisit.GetVisit(visit);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Visit>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Visit>());
        }

        [HttpPost]
        [Route("api/Visit/GetVisitReport_ListAll")]
        public List<VisitReportListALL> GetVisitReport_ListAll([FromBody] VisitGetList visit)
        {
            if (visit == null)
            {
                visit = new VisitGetList();
            }
            List<VisitReportListALL> myVisitList = new List<VisitReportListALL>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visit);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/GetVisitReport_ListAll");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                visit.StartDate = visit.StartDate.ToDateConvertYYYYMMDD();
                visit.EndDate = visit.EndDate.ToDateConvertYYYYMMDD();
                var result = bllVisit.GetVisitReport_ListAll(visit);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<VisitReportListALL>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<VisitReportListALL>());
        }

        [HttpPost]
        [Route("api/Visit/GetVisitReport_Details")]
        public List<VisitListDetails> GetVisitReport_Details([FromBody] VisittListDetailsGet visit)
        {
            if (visit == null)
            {
                visit = new VisittListDetailsGet();
            }
            List<VisitListDetails> myVisitList = new List<VisitListDetails>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visit);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/GetVisitReport_Details");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {               
                var result = bllVisit.GetVisitReportDetails(visit);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<VisitListDetails>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<VisitListDetails>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();
        //    string[] array = new string[6];

        //    array[0] = "spVisit_ListAll";
        //    array[1] = "@pVisitId~" + visit.VisitId;
        //    array[2] = "@pUserId~" + visit.UserId;
        //    array[3] = "@pVisitTypeId~" + visit.VisitTypeId;
        //    array[4] = "@pStartDate~" + visit.StartDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    array[5] = "@pEndDate~" + visit.EndDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Visit oVisit = new Visit();
        //                oVisit.VisitId = Convert.ToInt64(dtData.Rows[i]["VisitId"].ToString());
        //                oVisit.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oVisit.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                oVisit.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
        //                oVisit.AccountName = dtData.Rows[i]["AccountName"].ToString();
        //                oVisit.CityId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
        //                oVisit.CityName = dtData.Rows[i]["CityName"].ToString();
        //                oVisit.ContactPersonName = dtData.Rows[i]["ContactPersonName"].ToString();
        //                oVisit.VisitDetails = dtData.Rows[i]["VisitDetails"].ToString();
        //                oVisit.NextVisitDateTime = dtData.Rows[i]["NextVisitDateTime"].ToString().ToDateYYYYMMDDHHmm();
        //                oVisit.NextVisitSubject = dtData.Rows[i]["NextVisitSubject"].ToString();
        //                oVisit.Remakrs = dtData.Rows[i]["Remakrs"].ToString();
        //                oVisit.FilePath = dtData.Rows[i]["FilePath"].ToString();
        //                oVisit.Latitude = float.Parse(dtData.Rows[i]["Latitude"].ToString());
        //                oVisit.Longitude = float.Parse(dtData.Rows[i]["Longitude"].ToString());
        //                oVisit.Location = dtData.Rows[i]["Location"].ToString();
        //                oVisit.TripId = Convert.ToInt64(dtData.Rows[i]["TripId"].ToString());
        //                oVisit.PreviousVisitId = Convert.ToInt64(dtData.Rows[i]["PreviousVisitId"].ToString());
        //                oVisit.MapKM = float.Parse(dtData.Rows[i]["MapKM"].ToString());
        //                oVisit.IsActive = Convert.ToBoolean(dtData.Rows[i]["IsActive"]);
        //                oVisit.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                oVisit.VisitDate = dtData.Rows[i]["VisitDate"].ToString();
        //                oVisit.VisitTime = dtData.Rows[i]["VisitTime"].ToString();
        //                oVisit.NextVisitDate = dtData.Rows[i]["NextVisitDate"].ToString();
        //                oVisit.NextVisitTime = dtData.Rows[i]["NextVisitTime"].ToString();

        //                oVisit.CompanyMasterId = Convert.ToDecimal(dtData.Rows[i]["DDMCompanyMasterId"].ToString());
        //                oVisit.BranchMasterId = Convert.ToDecimal(dtData.Rows[i]["DDMBranchMasterId"].ToString());
        //                oVisit.DivisionMasterId = Convert.ToDecimal(dtData.Rows[i]["DDMDivisionMasterId"].ToString());

        //                oVisit.DDMVisitTypeId = Convert.ToDecimal(dtData.Rows[i]["DDMVisitTypeId"].ToString());
        //                oVisit.ModeOfCommunication = Convert.ToInt32(dtData.Rows[i]["ModeOfCommunication"].ToString());
        //                oVisit.StartTime = dtData.Rows[i]["StartTime"].ToString();
        //                oVisit.EndTime = dtData.Rows[i]["EndTime"].ToString();
        //                oVisit.VisitStatus = Convert.ToInt32(dtData.Rows[i]["VisitStatus"].ToString());
        //                oVisit.DDMStageId = Convert.ToDecimal(dtData.Rows[i]["DDMStageId"].ToString());
        //                oVisit.SelfieFilePath = dtData.Rows[i]["SelfieFilePath"].ToString();
        //                oVisit.FilePath2 = dtData.Rows[i]["FilePath2"].ToString();
        //                oVisit.FilePath3 = dtData.Rows[i]["FilePath3"].ToString();
        //                oVisit.FilePath4 = dtData.Rows[i]["FilePath4"].ToString();
        //                oVisit.CompanyName = dtData.Rows[i]["CompanyName"].ToString();
        //                oVisit.BranchName = dtData.Rows[i]["BranchName"].ToString();
        //                oVisit.DivisionName = dtData.Rows[i]["DivisionName"].ToString();

        //                oVisit.DMDStageName = dtData.Rows[i]["DMDStageName"].ToString();
        //                oVisit.DMDVisitTypeName = dtData.Rows[i]["DMDVisitTypeName"].ToString();

        //                myVisitList.Add(oVisit);
        //            }
        //        }

        //    }
        //    return myVisitList;
        //}

        [HttpPost]
        [Route("api/Visit/visitAdd")]
        public Visit VisitAdd([FromBody] Visit visit)
        {
            if (visit == null)
            {
                visit = new Visit();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visit);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/visitAdd");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                #region File Path set

                visit.FilePath = GetVisitDocumentPath(visit.FilePath);

                string visitFilePath2 = string.Empty;
                if (visit != null && visit.FilePath2 != null)
                {
                    visit.FilePath2 = GetVisitDocumentPath(visit.FilePath2);
                }
                string visitFilePath3 = string.Empty;
                if (visit != null && visit.FilePath3 != null)
                {
                    visit.FilePath3 = GetVisitDocumentPath(visit.FilePath3);
                }
                string visitFilePath4 = string.Empty;
                if (visit != null && visit.FilePath4 != null)
                {
                    visit.FilePath4 = GetVisitDocumentPath(visit.FilePath4);
                }
                string visitSelfieFilePath = string.Empty;
                if (visit != null && visit.SelfieFilePath != null)
                {
                    visit.SelfieFilePath = GetVisitDocumentPath(visit.SelfieFilePath);
                }
                #endregion
                visit.NextVisitDateTime = visit.NextVisitDate.ToDateConvertYYYYMMDDHHmmss();
                visit.StartTime = visit.StartTime.ToDateConvertYYYYMMDDHHmmss();
                visit.EndTime = visit.EndTime.ToDateConvertYYYYMMDDHHmmss();
                StatusCode result = bllVisit.VisitAdd(visit);
                if (result != null && result.Data != null)
                {
                    return (result.Data as Visit);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return visit;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[31];
        //    array[0] = "spVisit_Add";
        //    array[1] = "@pVisitId~0";
        //    array[2] = "@pCategoryMasterId~" + visit.CategoryMasterId;
        //    array[3] = "@pAccountMasterId~" + visit.AccountMasterId;
        //    array[4] = "@pCityId~" + visit.CityId;
        //    array[5] = "@pContactPersonName~" + visit.ContactPersonName;
        //    array[6] = "@pVisitDetails~" + visit.VisitDetails;
        //    array[7] = "@pNextVisitDateTime~" + visit.NextVisitDateTime.ToDateYYYYMMDDHHmm();
        //    array[8] = "@pNextVisitSubject~" + visit.NextVisitSubject;
        //    array[9] = "@pRemarks~" + visit.Remakrs;
        //    array[10] = "@pFilePath~" + visitDocumentPath;
        //    array[11] = "@pLatitude~" + visit.Latitude;
        //    array[12] = "@pLongitude~" + visit.Longitude;
        //    array[13] = "@pLocation~" + visit.Location;
        //    array[14] = "@pTripId~" + visit.TripId;
        //    array[15] = "@pPreviousVisitId~" + visit.PreviousVisitId;
        //    array[16] = "@pMapKM~" + visit.MapKM;
        //    array[17] = "@pUserId~" + visit.UserId;
        //    array[18] = "@pCompanyMasterId~" + visit.CompanyMasterId;
        //    array[19] = "@pBranchMasterId~" + visit.BranchMasterId;
        //    array[20] = "@pDivisionMasterId~" + visit.DivisionMasterId;
        //    array[21] = "@pVisitTypeId~" + visit.DDMVisitTypeId;
        //    array[22] = "@pModeOfCommunication~" + visit.ModeOfCommunication;
        //    array[23] = "@pStartTime~" + visit.StartTime.ToDateYYYYMMDDHHmm();
        //    array[24] = "@pEndTime~" + visit.EndTime.ToDateYYYYMMDDHHmm();
        //    array[25] = "@pVisitStatus~" + visit.VisitStatus;
        //    array[26] = "@pDDMStageId~" + visit.DDMStageId;
        //    array[27] = "@pSelfieFilePath~" + visitSelfieFilePath;
        //    array[28] = "@pFilePath2~" + visitFilePath2;
        //    array[29] = "@pFilePath3~" + visitFilePath3;
        //    array[30] = "@pFilePath4~" + visitFilePath4;

        //    string result = da.ExcNonQuery(ref array, true);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            visit.VisitId = Convert.ToInt64(array[1]);
        //            visit.Success = true;
        //            visit.ReturnMessage = "Visit Added Succesfully.";
        //        }
        //        else
        //        {
        //            visit.Success = false;
        //            visit.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return visit;
        //}

        [HttpPost]
        [Route("api/Visit/GetCategoryMasterList")]
        public List<CategoryMaster> GetCategoryMasterList([FromBody] CategoryMasterGet categoryMaster)
        {
            if (categoryMaster == null)
            {
                categoryMaster = new CategoryMasterGet();
            }
            List<CategoryMaster> myCategoryMasterList = new List<CategoryMaster>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(categoryMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/GetCategoryMasterList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllVisit.GetCategoryMasterList(categoryMaster);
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
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[2];
        //    array[0] = "spVisitCategory_ListAll";
        //    array[1] = "@pCategoryMasterId~" + categoryMaster.CategoryMasterId;
        //    array[2] = "@pUserId~" + categoryMaster.UserId;
        //    array[3] = "@pParameterString~" + categoryMaster.ParameterString;
        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                CategoryMaster oCategoryMaster = new CategoryMaster();
        //                oCategoryMaster.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oCategoryMaster.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                myCategoryMasterList.Add(oCategoryMaster);
        //            }
        //        }

        //    }
        //    return myCategoryMasterList;
        //}

        [HttpPost]
        [Route("api/Visit/GetVisitFromPlace")]
        public List<VisitFromPlace> GetVisitFromPlace([FromBody] FixedPayload visitFromPlace)
        {
            if (visitFromPlace == null)
            {
                visitFromPlace = new FixedPayload();
            }
            List<VisitFromPlace> myVisitFromPlace = new List<VisitFromPlace>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visitFromPlace);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/GetVisitFromPlace");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllVisit.GetVisitFromPlace(visitFromPlace);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<VisitFromPlace>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<VisitFromPlace>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[2];
        //    array[0] = "spVisitFromPlace_Get";
        //    array[1] = "@pUserId~" + visitFromPlace.UserId;

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                VisitFromPlace oVisitFromPlace = new VisitFromPlace();
        //                oVisitFromPlace.TripId = Convert.ToInt64(dtData.Rows[i]["TripId"].ToString());
        //                oVisitFromPlace.TripFromPlace = dtData.Rows[i]["TripFromPlace"].ToString();
        //                oVisitFromPlace.TripFromPlaceLatitude = float.Parse(dtData.Rows[i]["TripFromPlaceLatitude"].ToString());
        //                oVisitFromPlace.TripFromPlaceLongitude = float.Parse(dtData.Rows[i]["TripFromPlaceLongitude"].ToString());
        //                oVisitFromPlace.TripVehicleTypeId = Convert.ToInt64(dtData.Rows[i]["TripVehicleTypeId"].ToString());
        //                oVisitFromPlace.TripVehicleTypeName = dtData.Rows[i]["TripVehicleTypeName"].ToString();
        //                oVisitFromPlace.TripStartMeterReading = Convert.ToInt64(dtData.Rows[i]["TripStartMeterReading"].ToString());
        //                oVisitFromPlace.TripStartMeterReadingPhoto = dtData.Rows[i]["TripStartMeterReadingPhoto"].ToString();
        //                oVisitFromPlace.PreviousVisitId = Convert.ToInt64(dtData.Rows[i]["PreviousVisitId"].ToString());
        //                oVisitFromPlace.FromPlace = dtData.Rows[i]["FromPlace"].ToString();
        //                oVisitFromPlace.FromPlaceLatitude = float.Parse(dtData.Rows[i]["FromPlaceLatitude"].ToString());
        //                oVisitFromPlace.FromPlaceLongitude = float.Parse(dtData.Rows[i]["FromPlaceLongitude"].ToString());
        //                oVisitFromPlace.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                myVisitFromPlace.Add(oVisitFromPlace);
        //            }
        //        }

        //    }
        //    return myVisitFromPlace;
        //}

        [HttpPost]
        [Route("api/Visit/GetVisitAccountMaster")]
        public List<VisitAccountMaster> GetVisitAccountMaster([FromBody] VisitAccountMasterGet visitAccountMaster)
        {
            if (visitAccountMaster == null)
            {
                visitAccountMaster = new VisitAccountMasterGet();
            }
            List<VisitAccountMaster> myVisitAccountMasterList = new List<VisitAccountMaster>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visitAccountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/GetVisitAccountMaster");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllVisit.GetVisitAccountMaster(visitAccountMaster);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<VisitAccountMaster>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<VisitAccountMaster>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();
        //    string[] array = new string[5];

        //    array[0] = "spVisitAccountMasterGet";
        //    array[1] = "@pAccountMasterId~0";
        //    array[2] = "@pUserId~" + visitAccountMaster.UserId;
        //    array[3] = "@pLatitude~" + visitAccountMaster.Latitude;
        //    array[4] = "@pLongitude~" + visitAccountMaster.Longitude;

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                VisitAccountMaster oVisitAccountMaster = new VisitAccountMaster();
        //                oVisitAccountMaster.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
        //                oVisitAccountMaster.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oVisitAccountMaster.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                oVisitAccountMaster.AccountName = dtData.Rows[i]["AccountName"].ToString();
        //                oVisitAccountMaster.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
        //                oVisitAccountMaster.CityName = dtData.Rows[i]["CityName"].ToString();
        //                oVisitAccountMaster.PhoneNo = dtData.Rows[i]["PhoneNo"].ToString();
        //                oVisitAccountMaster.Email = dtData.Rows[i]["Email"].ToString();
        //                oVisitAccountMaster.Latitude = float.Parse(dtData.Rows[i]["Latitude"].ToString());
        //                oVisitAccountMaster.Longitude = float.Parse(dtData.Rows[i]["Longitude"].ToString());
        //                oVisitAccountMaster.Location = dtData.Rows[i]["Location"].ToString();
        //                oVisitAccountMaster.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                oVisitAccountMaster.ReportSetupId = Convert.ToInt64(dtData.Rows[i]["ReportSetupId"].ToString());
        //                oVisitAccountMaster.ReportName = dtData.Rows[i]["ReportName"].ToString();
        //                oVisitAccountMaster.APIName = dtData.Rows[i]["APIName"].ToString();
        //                oVisitAccountMaster.StoreProcedureName = dtData.Rows[i]["StoreProcedureName"].ToString();
        //                oVisitAccountMaster.ReportGroupBy = dtData.Rows[i]["ReportGroupBy"].ToString();
        //                oVisitAccountMaster.Filter = dtData.Rows[i]["Filter"].ToString();
        //                oVisitAccountMaster.ParameterString = dtData.Rows[i]["ParameterString"].ToString();
        //                myVisitAccountMasterList.Add(oVisitAccountMaster);
        //            }
        //        }
        //    }
        //    return myVisitAccountMasterList;
        //}

        #region "Public/Private Functions"
        private string GetVisitDocumentPath(string visitDocumentBaseString)
        {
            string visitDocumentPath = "";

            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            visitDocumentPath = Helpers.VisitDocumentPath + myfilename + ".jpeg";            
            //Helpers.VisitDocumentPath + myfilename + ".jpeg"; //WebConfigurationManager.AppSettings["VisitDocumentPath"] + myfilename + ".jpeg";                                                                                  
            string filepath = Helpers.VisitDocumentPath + myfilename + ".jpeg";
            //Helpers.VisitDocument + myfilename + ".jpeg"; // string filepath2 = HttpContext.Current.Server.MapPath("~/VisitDocuments/" + myfilename + ".jpeg");
            visitDocumentPath = visitDocumentPath.Replace(@"wwwroot/", "");
            if (visitDocumentBaseString == "" || visitDocumentBaseString.ToLower() == "string")
            {
                visitDocumentPath = "";
            }
            else
            {
                var bytess = Convert.FromBase64String(visitDocumentBaseString);
                using (var imageFile = new FileStream(filepath, FileMode.OpenOrCreate))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            return visitDocumentPath;

        }

      //  [HttpPost]
      //  [Route("api/Visit/VisitDetailsInsertUpdate")]
        //public VisitDetails VisitDetailsInsertUpdate([FromBody] List<VisitDetails> VisitDetails)
        //{
        //    VisitDetails visitDetailsupdate = new VisitDetails();
        //    DataAccess da = new DataAccess();

        //    if (VisitDetails != null && VisitDetails.Count() > 0)
        //    {

        //        foreach (var visitDetails1 in VisitDetails)
        //        {
        //            string[] detailsParams = new string[9];
        //            detailsParams[0] = "spVisitDetails_InsertUpdate";
        //            detailsParams[1] = "@pVisitDetailsId~" + visitDetails1.VisitDetailsId;
        //            detailsParams[2] = "@pVisitId~" + visitDetails1.VisitId;
        //            detailsParams[3] = "@pTableName~" + visitDetails1.TableName;
        //            detailsParams[4] = "@pReferenceId~" + visitDetails1.ReferenceId;
        //            detailsParams[5] = "@pRemarks~" + visitDetails1.Remarks;
        //            detailsParams[6] = "@pEditVersion~" + visitDetails1.EditVersion;
        //            detailsParams[7] = "@pEditUserMasterId~" + visitDetails1.EditUserMasterId;
        //            detailsParams[8] = "@returnValue~" + 0;

        //            string detailsResult = da.ExcNonQuery(ref detailsParams, false);

        //            if (detailsResult.Length > 0 && !detailsResult.Contains("S :"))
        //            {
        //                visitDetails1.Success = false;
        //                visitDetails1.ReturnMessage = "Visit details Add/Update failed: " + detailsResult;
        //                return visitDetails1;
        //            }

        //        }

        //    }
        //    visitDetailsupdate.Success = true;
        //    visitDetailsupdate.ReturnMessage = "Visit Add/Update Succesfully.";
        //    return visitDetailsupdate;

        //}

        [HttpPost]
        [Route("api/Visit/VisitDetailsDelete")]
        public VisitDetailsDelete VisitDetailsDelete([FromBody] VisitDetailsDelete visitDetails)
        {
            if (visitDetails == null)
            {
                visitDetails = new VisitDetailsDelete();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visitDetails);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/VisitDetailsDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllVisit.VisitDetailsDelete(visitDetails);
                if (result != null && result.Data != null)
                {
                    return (result.Data as VisitDetailsDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return visitDetails;

        }

        [HttpPost]
        [Route("api/Visit/VisitDelete")]
        public VisitDelete VisitDelete([FromBody] VisitDelete visit)
        {
            if (visit == null)
            {
                visit = new VisitDelete();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(visit);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/VisitDetailsDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllVisit.VisitDelete(visit);
                if (result != null && result.Data != null)
                {
                    return (result.Data as VisitDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return visit;

        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[3];
        //    array[0] = "spVisitDetails_Delete";
        //    array[1] = "@pVisitDetailsId~" + visitDetails.VisitDetailsId;
        //    array[2] = "@pVisitId~" + visitDetails.VisitId;
        //    string result = da.ExcNonQuery(ref array, false);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            visitDetails.Success = true;
        //            visitDetails.ReturnMessage = "Visit Details Deleted Succesfully.";
        //        }
        //        else
        //        {
        //            visitDetails.Success = false;
        //            visitDetails.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return visitDetails;
        //}
        #endregion

        [HttpPost]
        [Route("api/Visit/ListofInquiryGet")]
        public List<ListInquiry> ListofInquiryGet([FromBody] ListInquiryFilter ListInquiryFilter)
        {
            if (ListInquiryFilter == null)
            {
                ListInquiryFilter = new ListInquiryFilter();
            }
            List<ListInquiry> myListInquiryList = new List<ListInquiry>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(ListInquiryFilter);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Visit/ListofInquiryGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllVisit.ListofInquiryGet(ListInquiryFilter);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<ListInquiry>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<ListInquiry>());
        }
        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();
        //    string[] array = new string[8];

        //    array[0] = "spListofInquiry_Get";
        //    array[1] = "@pCategoryMasterId~" + ListInquiryFilter.CategoryMasterId;
        //    array[2] = "@pCompanyMasterId~" + ListInquiryFilter.CompanyMasterId;
        //    array[3] = "@pBranchMasterId~" + ListInquiryFilter.BranchMasterId;
        //    array[4] = "@pDivisionMasterId~" + ListInquiryFilter.DivisionMasterId;
        //    array[5] = "@pAccountMasterId~" + ListInquiryFilter.AccountMasterId;
        //    array[6] = "@pUserId~" + ListInquiryFilter.UserId;
        //    array[7] = "@pParameterString~" + ListInquiryFilter.ParameterString;

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                ListInquiry oListInquiry = new ListInquiry();
        //                oListInquiry.Select = Convert.ToInt32(dtData.Rows[i]["Select"].ToString());
        //                oListInquiry.InquiryDetailsId = Convert.ToDecimal(dtData.Rows[i]["InquiryDetailsId"].ToString());
        //                oListInquiry.InquiryId = Convert.ToDecimal(dtData.Rows[i]["InquiryId"].ToString());
        //                oListInquiry.InquiryMode = Convert.ToInt32(dtData.Rows[i]["InquiryMode"].ToString());
        //                oListInquiry.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oListInquiry.InquiryDate = dtData.Rows[i]["InquiryDate"].ToString();
        //                oListInquiry.ProductId = Convert.ToDecimal(dtData.Rows[i]["ProductId"].ToString());
        //                oListInquiry.Quantity = Convert.ToDecimal(dtData.Rows[i]["Quantity"].ToString());
        //                oListInquiry.Rate = Convert.ToDecimal(dtData.Rows[i]["Rate"].ToString());
        //                oListInquiry.Amount = Convert.ToDecimal(dtData.Rows[i]["Amount"].ToString());
        //                oListInquiry.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                oListInquiry.ProductName = dtData.Rows[i]["ProductName"].ToString();
                        
        //                myListInquiryList.Add(oListInquiry);
        //            }
        //        }
        //    }
        //    return myListInquiryList;
        //}
    }
}
