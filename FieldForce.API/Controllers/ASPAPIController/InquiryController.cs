using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class InquiryController : BaseController
    {
        #region Private Variable

        BLLInquiry bllInquiry;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public InquiryController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllInquiry = new BLLInquiry();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Method

        [HttpPost]
        [Route("api/Inquiry/GetInquiryList")]
        public List<Inquiry> GetInquiryList([FromBody] InquiryListGet inquirygetlistget)
        {
            if (inquirygetlistget == null)
            {
                inquirygetlistget = new InquiryListGet();
            }
            List<Inquiry> myInquiryList = new List<Inquiry>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(inquirygetlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Inquiry/GetInquiryList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                inquirygetlistget.FromDate = inquirygetlistget.FromDate.ToDateConvertYYYYMMDD();
                inquirygetlistget.ToDate = inquirygetlistget.ToDate.ToDateConvertYYYYMMDD();
                var result = bllInquiry.GetInquiryList(inquirygetlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Inquiry>);
                }
            }
            catch (Exception ex)
            {                
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Inquiry>());
            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[6];
            //array[0] = "spInquiryList_Get";
            //array[1] = "@pInquiryId~" + Inquiry.InquiryId;
            //array[2] = "@pUserId~" + Inquiry.UserId;
            //array[3] = "@pParameterString~" + Inquiry.ParameterString;
            //array[4] = "@pAccountMasterId~" + Inquiry.AccountMasterId;
            //array[5] = "@pStartDate~" + Inquiry.FromDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
            //array[6] = "@pEndDate~" + Inquiry.ToDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            Inquiry oInquiry = new Inquiry();
            //            oInquiry.InquiryId = Convert.ToInt64(dtData.Rows[i]["InquiryId"].ToString());
            //            oInquiry.InquiryDate = dtData.Rows[i]["InquiryDate"].ToString();
            //            oInquiry.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
            //            oInquiry.AccountName = dtData.Rows[i]["AccountName"].ToString();
            //            oInquiry.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
            //            oInquiry.CityName = dtData.Rows[i]["CityName"].ToString();
            //            oInquiry.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
            //            oInquiry.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
            //            oInquiry.InquiryAmount = Convert.ToDecimal(dtData.Rows[i]["InquiryAmount"].ToString());
            //            oInquiry.InquiryStatusId = Convert.ToInt64(dtData.Rows[i]["InquiryStatusId"].ToString());
            //            oInquiry.InquiryStatusName = dtData.Rows[i]["InquiryStatusName"].ToString();
            //            oInquiry.DistributorAccountMasterId = Convert.ToInt64(dtData.Rows[i]["DistributorAccountMasterId"].ToString());
            //            oInquiry.DistributorAccountName = dtData.Rows[i]["DistributorAccountName"].ToString();

            //            oInquiry.CompanyMasterId = Convert.ToDecimal(dtData.Rows[i]["CompanyMasterId"].ToString());
            //            oInquiry.BranchMasterId = Convert.ToDecimal(dtData.Rows[i]["BranchMasterId"].ToString());
            //            oInquiry.DivisionMasterId = Convert.ToDecimal(dtData.Rows[i]["DivisionMasterId"].ToString());
            //            oInquiry.ModeOfCommunication = Convert.ToInt32(dtData.Rows[i]["ModeOfCommunication"].ToString());
            //            oInquiry.FilePath2 = dtData.Rows[i]["FilePath2"].ToString();
            //            oInquiry.FilePath3 = dtData.Rows[i]["FilePath3"].ToString();
            //            oInquiry.FilePath4 = dtData.Rows[i]["FilePath4"].ToString();

            //            myInquiryList.Add(oInquiry);


            //        }
            //    }

            //}
            //return myInquiryList;
        }

        [HttpPost]
        [Route("api/Inquiry/GetInquiryDetails")]
        public List<Inquiry> GetInquiryDetails([FromBody] InquiryListDetails inquirygetlistget)
        {
            if (inquirygetlistget == null)
            {
                inquirygetlistget = new InquiryListDetails();
            }
            inquirygetlistget.ParameterString ??= string.Empty;
            List<Inquiry> myInquiryList = new List<Inquiry>();

            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(inquirygetlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetPartyDealerDetails");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllInquiry.GetInquiryDetails(inquirygetlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Inquiry>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Inquiry>());

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[2];
            //array[0] = "spInquiry_Get";
            //array[1] = "@pInquiryId~" + Inquiry.InquiryId;

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            Inquiry oInquiry = new Inquiry();
            //            oInquiry.InquiryId = Convert.ToInt64(dtData.Rows[i]["InquiryId"].ToString());
            //            oInquiry.InquiryDate = dtData.Rows[i]["InquiryDate"].ToString();
            //            oInquiry.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
            //            oInquiry.AccountName = dtData.Rows[i]["AccountName"].ToString();
            //            oInquiry.ContactPersonName = dtData.Rows[i]["ContactPersonName"].ToString();
            //            oInquiry.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
            //            oInquiry.CityName = dtData.Rows[i]["CityName"].ToString();
            //            oInquiry.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
            //            oInquiry.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
            //            oInquiry.InquiryMode = Convert.ToInt64(dtData.Rows[i]["InquiryMode"].ToString());
            //            oInquiry.InquiryModeName = dtData.Rows[i]["InquiryModeName"].ToString();
            //            oInquiry.InquiryAmount = Convert.ToDecimal(dtData.Rows[i]["InquiryAmount"].ToString());
            //            oInquiry.Remarks = dtData.Rows[i]["Remarks"].ToString();
            //            oInquiry.FilePath = dtData.Rows[i]["FilePath"].ToString();
            //            oInquiry.InquiryStatusId = Convert.ToInt64(dtData.Rows[i]["InquiryStatusId"].ToString());
            //            oInquiry.InquiryStatusName = dtData.Rows[i]["InquiryStatusName"].ToString();
            //            oInquiry.DistributorAccountMasterId = Convert.ToInt64(dtData.Rows[i]["DistributorAccountMasterId"].ToString());
            //            oInquiry.DistributorAccountName = dtData.Rows[i]["DistributorAccountName"].ToString();
            //            oInquiry.CompanyMasterId = Convert.ToDecimal(dtData.Rows[i]["CompanyMasterId"].ToString());
            //            oInquiry.BranchMasterId = Convert.ToDecimal(dtData.Rows[i]["BranchMasterId"].ToString());
            //            oInquiry.DivisionMasterId = Convert.ToDecimal(dtData.Rows[i]["DivisionMasterId"].ToString());
            //            oInquiry.ModeOfCommunication = Convert.ToInt32(dtData.Rows[i]["ModeOfCommunication"].ToString());
            //            oInquiry.FilePath2 = dtData.Rows[i]["FilePath2"].ToString();
            //            oInquiry.FilePath3 = dtData.Rows[i]["FilePath3"].ToString();
            //            oInquiry.FilePath4 = dtData.Rows[i]["FilePath4"].ToString();

            //            List<InquiryDetails> myInquiryDetailsList = new List<InquiryDetails>();

            //            DataAccess daDtl = new DataAccess();
            //            DataTable dtDataDtl = new DataTable();

            //            string[] arrayDtl = new string[2];
            //            arrayDtl[0] = "spInquiryDetails_Get";
            //            arrayDtl[1] = "@pInquiryId~" + oInquiry.InquiryId;

            //            DataTable dtDataDetails = new DataTable();
            //            dtDataDetails = daDtl.getListAllData(arrayDtl);

            //            if (dtDataDetails != null)
            //            {
            //                if (dtDataDetails.Rows.Count > 0)
            //                {
            //                    for (int row = 0; row < dtDataDetails.Rows.Count; row++)
            //                    {
            //                        InquiryDetails oInquiryDetails = new InquiryDetails();
            //                        oInquiryDetails.InquiryDetailsId = Convert.ToInt64(dtDataDetails.Rows[row]["InquiryDetailsId"].ToString());
            //                        oInquiryDetails.InquiryId = Convert.ToInt64(dtDataDetails.Rows[row]["InquiryId"].ToString());
            //                        oInquiryDetails.ProductId = Convert.ToInt64(dtDataDetails.Rows[row]["ProductId"].ToString());
            //                        oInquiryDetails.ProductName = dtDataDetails.Rows[row]["ProductName"].ToString();
            //                        oInquiryDetails.Unit = dtDataDetails.Rows[row]["Unit"].ToString();
            //                        oInquiryDetails.Quantity = Convert.ToDecimal(dtDataDetails.Rows[row]["Quantity"].ToString());
            //                        oInquiryDetails.Rate = Convert.ToDecimal(dtDataDetails.Rows[row]["Rate"].ToString());
            //                        oInquiryDetails.Amount = Convert.ToDecimal(dtDataDetails.Rows[row]["Amount"].ToString());
            //                        oInquiryDetails.VisitStatus = Convert.ToInt32(dtDataDetails.Rows[i]["VisitStatus"].ToString());

            //                        myInquiryDetailsList.Add(oInquiryDetails);
            //                    }
            //                }

            //            }
            //            oInquiry.InquiryDetails = myInquiryDetailsList;
            //            myInquiryList.Add(oInquiry);


            //        }
            //    }

            //}
            //return myInquiryList;
            //}
        }

        [HttpPost]
        [Route("api/Inquiry/InquiryInsertUpdate")]
        public Inquiry InquiryInsertUpdate([FromBody] Inquiry Inquiry)
        {
            if (Inquiry == null)
            {
                Inquiry = new Inquiry();
                Inquiry.ReturnMessage = "Internal Error - Mismatched Payload type";
                Inquiry.Success = false;
                return Inquiry;
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(Inquiry);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/AccountMasterInsertUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                Inquiry.InquiryDate = Inquiry.InquiryDate.ToDateConvertYYYYMMDD();
                StatusCode result = bllInquiry.InquiryInsertUpdate(Inquiry);
                if (result != null && result.Data != null)
                {
                    var saved = result.Data as Inquiry;
                    if (saved != null && saved.InquiryId > 0 && !string.IsNullOrWhiteSpace(Inquiry.UdfColumns))
                    {
                        new FieldForceWeb.BLL.ControlSettingMaster.BLLControlSettingMaster().SaveHeaderUdf(
                            new FieldForceWeb.Model.ControlSettingMaster.HeaderUdfSaveRequest
                            {
                                TableName = "Inquiry",
                                KeyColumnName = "InquiryId",
                                KeyId = saved.InquiryId,
                                UdfColumns = Inquiry.UdfColumns,
                                UdfValues = Inquiry.UdfValues ?? string.Empty,
                                UdfUpdateValues = Inquiry.UdfUpdateValues ?? string.Empty,
                                UserId = Inquiry.UserId > 0 ? Inquiry.UserId : 1
                            },
                            GetClaimsValue(SessionValue.connectionString.ToString()));
                    }
                    return saved;
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Inquiry;
            //    long crntInquiryID = 0;
            //    long.TryParse(Inquiry.InquiryId.ToString(), out crntInquiryID);

            //    DataAccess da = new DataAccess();
            //    string[] array = new string[19];
            //    array[0] = "spInquiry_InsertUpdate";
            //    array[1] = "@pInquiryId~" + Inquiry.InquiryId;
            //    array[2] = "@pInquiryDate~" + Inquiry.InquiryDate;
            //    array[3] = "@pInquiryMode~" + Inquiry.InquiryMode;
            //    array[4] = "@pCategoryMasterId~" + Inquiry.CategoryMasterId;
            //    array[5] = "@pAccountMasterId~" + Inquiry.AccountMasterId;
            //    array[6] = "@pContactPersonName~" + Inquiry.ContactPersonName;
            //    array[7] = "@pDistributorAccountMasterId~" + Inquiry.DistributorAccountMasterId;
            //    array[8] = "@pRemarks~" + Inquiry.Remarks;
            //    array[9] = "@pFilePath~" + InquiryFilePath;
            //    array[10] = "@pStatusId~" + Inquiry.InquiryStatusId;
            //    array[11] = "@pUserId~" + Inquiry.UserId;
            //    array[12] = "@pCompanyMasterId~" + Inquiry.CompanyMasterId;
            //    array[13] = "@pBranchMasterId~" + Inquiry.BranchMasterId;
            //    array[14] = "@pDivisionMasterId~" + Inquiry.DivisionMasterId;
            //    array[15] = "@pModeOfCommunication~" + Inquiry.ModeOfCommunication;
            //    array[16] = "@pFilePath2~" + inquiryFilePath2;
            //    array[17] = "@pFilePath3~" + inquiryFilePath3;
            //    array[18] = "@pFilePath4~" + inquiryFilePath4;

            //    string InquiryResult = "";
            //    if (crntInquiryID == 0)
            //    {
            //        InquiryResult = da.ExcNonQuery(ref array, true);
            //    }
            //    else
            //    {
            //        InquiryResult = da.ExcNonQuery(ref array, false);
            //    }

            //    if (InquiryResult.Length > 0 && InquiryResult.Contains("S :"))
            //    {
            //        if (crntInquiryID == 0)
            //        {
            //            Inquiry.InquiryId = Convert.ToInt64(array[1]);
            //        }

            //        if (Inquiry.InquiryDetails != null && Inquiry.InquiryDetails.Count > 0)
            //        {
            //            foreach (var InquiryDetails in Inquiry.InquiryDetails)
            //            {
            //                string[] detailsParams = new string[9];
            //                detailsParams[0] = "spInquiryDetails_InsertUpdate";
            //                detailsParams[1] = "@pInquiryDetailsId~" + InquiryDetails.InquiryDetailsId;
            //                detailsParams[2] = "@pInquiryId~" + Inquiry.InquiryId;
            //                detailsParams[3] = "@pProductId~" + InquiryDetails.ProductId;
            //                detailsParams[4] = "@pQuantity~" + InquiryDetails.Quantity;
            //                detailsParams[5] = "@pRate~" + InquiryDetails.Rate;
            //                detailsParams[6] = "@pAmount~" + InquiryDetails.Amount;
            //                detailsParams[7] = "@pUserId~" + InquiryDetails.UserId;
            //                detailsParams[8] = "@pVisitStatus~" + InquiryDetails.VisitStatus;

            //                string detailsResult = da.ExcNonQuery(ref detailsParams, false);

            //                if (detailsResult.Length > 0 && !detailsResult.Contains("S :"))
            //                {
            //                    Inquiry.Success = false;
            //                    Inquiry.ReturnMessage = "Inquiry details update failed: " + detailsResult;
            //                    return Inquiry;
            //                }
            //            }
            //        }
            //        Inquiry.Success = true;
            //        Inquiry.ReturnMessage = "Inquiry Add/Update Succesfully.";
            //        Inquiry.FilePath = "";
            //    }
            //    else
            //    {
            //        Inquiry.Success = false;
            //        Inquiry.ReturnMessage = InquiryResult.ToString();
            //        Inquiry.FilePath = "";
            //    }
            //    return Inquiry;
        }

        //[HttpPost]
        //[Route("api/Inquiry/InquiryDetailsInsertUpdate")]
        //    public InquiryDetails InquiryDetailsInsertUpdate([FromBody] InquiryDetails inquiryDetails)
        //    {
        //    List<InquiryDetails> myInquiryList = new List<InquiryDetails>();
        //    #region Api Login Details Add    
        //    try
        //    {
        //        string json = JsonConvert.SerializeObject(inquiryDetails);
        //        StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Inquiry/InquiryDetailsInsertUpdate");
        //    }
        //    catch (Exception ex)
        //    {
        //        ExceptionLog.WriteErrorLog(ex);
        //    }
        //    #endregion

        //    try
        //    {

        //        var result = bllInquiry.InquiryDetailsInsertUpdate(inquiryDetails);
        //        if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
        //        {
        //            return (result.Data as List<InquiryDetails>);
        //        }
        //    }
        //    catch (Exception ex)
        //    {
        //        ExceptionLog.WriteErrorLog(ex);
        //    }
        //    return (new List<InquiryDetails>());
        //}
        //    DataAccess da = new DataAccess();
        //    string[] array = new string[8];
        //    array[0] = "spInquiryDetails_InsertUpdate";
        //    array[1] = "@pInquiryDetailsId~" + InquiryDetails.InquiryDetailsId;
        //    array[2] = "@pInquiryId~" + InquiryDetails.InquiryId;
        //    array[3] = "@pProductId~" + InquiryDetails.ProductId;
        //    array[4] = "@pQuantity~" + InquiryDetails.Quantity;
        //    array[5] = "@pRate~" + InquiryDetails.Rate;
        //    array[6] = "@pAmount~" + InquiryDetails.Amount;
        //    array[7] = "@pUserId~" + InquiryDetails.UserId;


        //    string result = da.ExcNonQuery(ref array, true);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            InquiryDetails.InquiryDetailsId = Convert.ToInt64(array[1]);
        //            InquiryDetails.Success = true;
        //            InquiryDetails.ReturnMessage = "Inquiry Details Add/Update Succesfully.";
        //        }
        //        else
        //        {
        //            InquiryDetails.Success = false;
        //            InquiryDetails.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return InquiryDetails;
        //}


        [HttpPost]
        [Route("api/Inquiry/InquiryDelete")]
        public InquiryListDelete InquiryDelete([FromBody] InquiryListDelete inquirylistdelete)
        {
            if (inquirylistdelete == null)
            {
                inquirylistdelete = new InquiryListDelete();
            }
            Inquiry myInquiryList = new Inquiry();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(inquirylistdelete);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Inquiry/InquiryDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllInquiry.InquiryDelete(inquirylistdelete);
                if (result != null && result.Data != null)
                {
                    return (result.Data as InquiryListDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return inquirylistdelete;

            //    DataAccess da = new DataAccess();
            //    string[] array = new string[4];
            //    array[0] = "spInquiry_Delete";
            //    array[1] = "@pInquiryId~" + Inquiry.InquiryId;
            //    array[2] = "@pUserId~" + Inquiry.UserId;
            //    array[3] = "@pRemarks~" + Inquiry.Remarks;
            //    string result = da.ExcNonQuery(ref array, false);
            //    if (result.Length > 0)
            //    {
            //        if (result.Contains("S :"))
            //        {
            //            Inquiry.Success = true;
            //            Inquiry.ReturnMessage = "Inquiry Deleted Succesfully.";
            //        }
            //        else
            //        {
            //            Inquiry.Success = false;
            //            Inquiry.ReturnMessage = result.ToString();
            //        }
            //    }
            //    return Inquiry;
            //}
        }

        [HttpPost]
        [Route("api/Inquiry/InquiryDetailsDelete")]
        public InquiryDetails InquiryDetailsDelete([FromBody] InquiryDetails inquiryDetails)
        {
            if (inquiryDetails == null)
            {
                inquiryDetails = new InquiryDetails();
            }
            Quotation myQuotationList = new Quotation();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(inquiryDetails);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/QuotationDetails/QuotationDetailsDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllInquiry.InquiryDetailsDelete(inquiryDetails);
                if (result != null && result.Data != null)
                {
                    return (result.Data as InquiryDetails);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return inquiryDetails;

            //DataAccess da = new DataAccess();
            //string[] array = new string[3];
            //array[0] = "spInquiryDetails_Delete";
            //array[1] = "@pInquiryDetailsId~" + InquiryDetails.InquiryDetailsId;
            //array[2] = "@pUserId~" + InquiryDetails.UserId;
            //string result = da.ExcNonQuery(ref array, false);
            //if (result.Length > 0)
            //{
            //    if (result.Contains("S :"))
            //    {
            //        InquiryDetails.Success = true;
            //        InquiryDetails.ReturnMessage = "Inquiry Details Deleted Succesfully.";
            //    }
            //    else
            //    {
            //        InquiryDetails.Success = false;
            //        InquiryDetails.ReturnMessage = result.ToString();
            //    }
            //}
            //return InquiryDetails;
        }

        [HttpPost]
        [Route("api/Inquiry/GetEntryInquiryList")]
        public List<InquiryEntryList> GetEntryInquiryList([FromBody] InquiryListGet inquirygetlistget)
        {
            if (inquirygetlistget == null)
            {
                inquirygetlistget = new InquiryListGet();
            }
            List<Inquiry> myInquiryList = new List<Inquiry>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(inquirygetlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Inquiry/GetInquiryList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                inquirygetlistget.FromDate = inquirygetlistget.FromDate.ToDateConvertYYYYMMDD();
                inquirygetlistget.ToDate = inquirygetlistget.ToDate.ToDateConvertYYYYMMDD();

                var result = bllInquiry.GetEntryInquiryList(inquirygetlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<InquiryEntryList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<InquiryEntryList>());
        }

        [HttpPost]
        [Route("api/Inquiry/InquiryDetailsGet")]
        public List<Inquiry> InquiryDetailsGet([FromBody] InquiryListDetails inquirygetlistget)
        {
            if (inquirygetlistget == null)
            {
                inquirygetlistget = new InquiryListDetails();
            }
            inquirygetlistget.ParameterString ??= string.Empty;
            List<Inquiry> myInquiryList = new List<Inquiry>();

            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(inquirygetlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Inquiry/GetEntryInquiryList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllInquiry.InquiryDetailsGet(inquirygetlistget);
                var list = (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                    ? (result.Data as List<Inquiry>) ?? new List<Inquiry>()
                    : new List<Inquiry>();

                var connStr = GetClaimsValue(SessionValue.connectionString.ToString());
                var udfData = new FieldForceWeb.BLL.ControlSettingMaster.BLLControlSettingMaster()
                    .GetHeaderUdf("Inquiry", "InquiryId", inquirygetlistget.InquiryId, connStr);
                if (udfData != null && udfData.Count > 0)
                {
                    if (list.Count == 0)
                    {
                        list.Add(new Inquiry { InquiryId = inquirygetlistget.InquiryId, UdfData = udfData });
                    }
                    else
                    {
                        list[0].UdfData = udfData;
                    }
                }
                return list;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Inquiry>());
        }

        [HttpPost]
        [Route("api/Inquiry/InquiryPendingDetailsGet")]
        public List<InquiryPendingGet> InquiryPendingGet([FromBody] InquiryListDetails quotationlistget)
        {
            if (quotationlistget == null)
            {
                quotationlistget = new InquiryListDetails();
            }
            List<InquiryPendingGet> myQuotationList = new List<InquiryPendingGet>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(quotationlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Inquiry/InquiryPendingDetailsGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllInquiry.InquiryPendingGet(quotationlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<InquiryPendingGet>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<InquiryPendingGet>());
        }
        #endregion

    }
}

