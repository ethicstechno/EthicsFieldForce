using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class QuotationController : BaseController
    {
        #region Private Variable

        BLLQuotation bllQuotation;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion

        #region Constructor
        public QuotationController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllQuotation = new BLLQuotation();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Method
        [HttpPost]
        [Route("api/Quotation/GetQuotationList")]
        public List<QuotationSearchList> GetQuotationList([FromBody] QuotationListGet quotationlistget)
        {
            if (quotationlistget == null)
            {
                quotationlistget = new QuotationListGet();
            }
            List<Quotation> myQuotationList = new List<Quotation>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(quotationlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Quotation/GetQuotationList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                quotationlistget.FromDate = quotationlistget.FromDate.ToDateConvertYYYYMMDD();
                quotationlistget.ToDate = quotationlistget.ToDate.ToDateConvertYYYYMMDD();

                var result = bllQuotation.GetQuotationList(quotationlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<QuotationSearchList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<QuotationSearchList>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[6];
        //    array[0] = "spQuotationList_Get";
        //    array[1] = "@pQuotationId~" + Quotation.QuotationId;
        //    array[2] = "@pUserId~" + Quotation.UserId;
        //    array[3] = "@pAccountMasterId~" + Quotation.AccountMasterId;
        //    array[4] = "@pStartDate~" + Quotation.FromDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    array[5] = "@pEndDate~" + Quotation.ToDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Quotation oQuotation = new Quotation();
        //                oQuotation.QuotationId = Convert.ToInt64(dtData.Rows[i]["QuotationId"].ToString());
        //                oQuotation.QuotationDate = dtData.Rows[i]["QuotationDate"].ToString();
        //                oQuotation.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
        //                oQuotation.AccountName = dtData.Rows[i]["AccountName"].ToString();
        //                oQuotation.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
        //                oQuotation.CityName = dtData.Rows[i]["CityName"].ToString();
        //                oQuotation.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oQuotation.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                oQuotation.QuotationAmount = Convert.ToDecimal(dtData.Rows[i]["QuotationAmount"].ToString());
        //                oQuotation.QuotationStatusId = Convert.ToInt64(dtData.Rows[i]["QuotationStatusId"].ToString());
        //                oQuotation.QuotationStatusName = dtData.Rows[i]["QuotationStatusName"].ToString();
        //                oQuotation.DistributorAccountMasterId = Convert.ToInt64(dtData.Rows[i]["DistributorAccountMasterId"].ToString());
        //                oQuotation.DistributorAccountName = dtData.Rows[i]["DistributorAccountName"].ToString();

        //                oQuotation.CompanyMasterId = Convert.ToDecimal(dtData.Rows[i]["CompanyMasterId"].ToString());
        //                oQuotation.BranchMasterId = Convert.ToDecimal(dtData.Rows[i]["BranchMasterId"].ToString());
        //                oQuotation.DivisionMasterId = Convert.ToDecimal(dtData.Rows[i]["DivisionMasterId"].ToString());
        //                oQuotation.ModeOfCommunication = Convert.ToInt32(dtData.Rows[i]["ModeOfCommunication"].ToString());
        //                oQuotation.FilePath2 = dtData.Rows[i]["FilePath2"].ToString();
        //                oQuotation.FilePath3 = dtData.Rows[i]["FilePath3"].ToString();
        //                oQuotation.FilePath4 = dtData.Rows[i]["FilePath4"].ToString();

        //                myQuotationList.Add(oQuotation);


        //            }
        //        }

        //    }
        //    return myQuotationList;
        //}

        [HttpPost]
        [Route("api/Quotation/GetQuotationDetails")]
        public List<Quotation> GetQuotationDetails([FromBody] QuotationListDetails quotationlistget)
        {
            if (quotationlistget == null)
            {
                quotationlistget = new QuotationListDetails();
            }
            quotationlistget.ParameterString ??= string.Empty;
            List<Quotation> myQuotationList = new List<Quotation>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(quotationlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Quotation/GetQuotationDetails");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllQuotation.GetQuotationDetails(quotationlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Quotation>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Quotation>());
        }
    
        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[2];
        //    array[0] = "spQuotation_Get";
        //    array[1] = "@pQuotationId~" + Quotation.QuotationId;

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Quotation oQuotation = new Quotation();
        //                oQuotation.QuotationId = Convert.ToInt64(dtData.Rows[i]["QuotationId"].ToString());
        //                oQuotation.QuotationDate = dtData.Rows[i]["QuotationDate"].ToString();
        //                oQuotation.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
        //                oQuotation.AccountName = dtData.Rows[i]["AccountName"].ToString();
        //                oQuotation.ContactPersonName = dtData.Rows[i]["ContactPersonName"].ToString();
        //                oQuotation.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
        //                oQuotation.CityName = dtData.Rows[i]["CityName"].ToString();
        //                oQuotation.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oQuotation.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                oQuotation.QuotationMode = Convert.ToInt64(dtData.Rows[i]["QuotationMode"].ToString());
        //                oQuotation.QuotationModeName = dtData.Rows[i]["QuotationModeName"].ToString();
        //                oQuotation.QuotationAmount = Convert.ToDecimal(dtData.Rows[i]["QuotationAmount"].ToString());
        //                oQuotation.Remarks = dtData.Rows[i]["Remarks"].ToString();
        //                oQuotation.FilePath = dtData.Rows[i]["FilePath"].ToString();
        //                oQuotation.QuotationStatusId = Convert.ToInt64(dtData.Rows[i]["QuotationStatusId"].ToString());
        //                oQuotation.QuotationStatusName = dtData.Rows[i]["QuotationStatusName"].ToString();
        //                oQuotation.DistributorAccountMasterId = Convert.ToInt64(dtData.Rows[i]["DistributorAccountMasterId"].ToString());
        //                oQuotation.DistributorAccountName = dtData.Rows[i]["DistributorAccountName"].ToString();
        //                oQuotation.CompanyMasterId = Convert.ToDecimal(dtData.Rows[i]["CompanyMasterId"].ToString());
        //                oQuotation.BranchMasterId = Convert.ToDecimal(dtData.Rows[i]["BranchMasterId"].ToString());
        //                oQuotation.DivisionMasterId = Convert.ToDecimal(dtData.Rows[i]["DivisionMasterId"].ToString());
        //                oQuotation.ModeOfCommunication = Convert.ToInt32(dtData.Rows[i]["ModeOfCommunication"].ToString());
        //                oQuotation.FilePath2 = dtData.Rows[i]["FilePath2"].ToString();
        //                oQuotation.FilePath3 = dtData.Rows[i]["FilePath3"].ToString();
        //                oQuotation.FilePath4 = dtData.Rows[i]["FilePath4"].ToString();

        //                List<QuotationDetails> myQuotationDetailsList = new List<QuotationDetails>();

        //                DataAccess daDtl = new DataAccess();
        //                DataTable dtDataDtl = new DataTable();

        //                string[] arrayDtl = new string[2];
        //                arrayDtl[0] = "spQuotationDetails_Get";
        //                arrayDtl[1] = "@pQuotationId~" + oQuotation.QuotationId;

        //                DataTable dtDataDetails = new DataTable();
        //                dtDataDetails = daDtl.getListAllData(arrayDtl);

        //                if (dtDataDetails != null)
        //                {
        //                    if (dtDataDetails.Rows.Count > 0)
        //                    {
        //                        for (int row = 0; row < dtDataDetails.Rows.Count; row++)
        //                        {
        //                            QuotationDetails oQuotationDetails = new QuotationDetails();
        //                            oQuotationDetails.QuotationDetailsId = Convert.ToInt64(dtDataDetails.Rows[row]["QuotationDetailsId"].ToString());
        //                            oQuotationDetails.QuotationId = Convert.ToInt64(dtDataDetails.Rows[row]["QuotationId"].ToString());
        //                            oQuotationDetails.ProductId = Convert.ToInt64(dtDataDetails.Rows[row]["ProductId"].ToString());
        //                            oQuotationDetails.ProductName = dtDataDetails.Rows[row]["ProductName"].ToString();
        //                            oQuotationDetails.Unit = dtDataDetails.Rows[row]["Unit"].ToString();
        //                            oQuotationDetails.Quantity = Convert.ToDecimal(dtDataDetails.Rows[row]["Quantity"].ToString());
        //                            oQuotationDetails.Rate = Convert.ToDecimal(dtDataDetails.Rows[row]["Rate"].ToString());
        //                            oQuotationDetails.Amount = Convert.ToDecimal(dtDataDetails.Rows[row]["Amount"].ToString());
        //                            oQuotationDetails.VisitStatus = Convert.ToInt32(dtDataDetails.Rows[i]["VisitStatus"].ToString());

        //                            myQuotationDetailsList.Add(oQuotationDetails);
        //                        }
        //                    }

        //                }
        //                oQuotation.QuotationDetails = myQuotationDetailsList;
        //                myQuotationList.Add(oQuotation);


        //            }
        //        }

        //    }
        //    return myQuotationList;
        //}

        [HttpPost]
        [Route("api/Quotation/QuotationInsertUpdate")]
        public Quotation QuotationInsertUpdate([FromBody] Quotation quotation)
        {
            if (quotation == null)
            {
                quotation = new Quotation();
                quotation.ReturnMessage = "Internal Error - Mismatched Payload type";
                quotation.Success = false;
                return quotation;
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(quotation);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Quotation/QuotationInsertUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                quotation.QuotationDate = quotation.QuotationDate.ToDateConvertYYYYMMDD();
                quotation.ExpectedDispatchDate = quotation.ExpectedDispatchDate.ToDateConvertYYYYMMDD();

                StatusCode result = bllQuotation.QuotationInsertUpdate(quotation);
                if (result != null && result.Data != null)
                {
                    var saved = result.Data as Quotation;
                    if (saved != null && saved.QuotationId > 0 && !string.IsNullOrWhiteSpace(quotation.UdfColumns))
                    {
                        new FieldForceWeb.BLL.ControlSettingMaster.BLLControlSettingMaster().SaveHeaderUdf(
                            new FieldForceWeb.Model.ControlSettingMaster.HeaderUdfSaveRequest
                            {
                                TableName = "Quotation",
                                KeyColumnName = "QuotationId",
                                KeyId = saved.QuotationId,
                                UdfColumns = quotation.UdfColumns,
                                UdfValues = quotation.UdfValues ?? string.Empty,
                                UdfUpdateValues = quotation.UdfUpdateValues ?? string.Empty,
                                UserId = quotation.UserId > 0 ? quotation.UserId : 1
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
            return quotation;
        }

        //    long crntQuotationID = 0;
        //    long.TryParse(Quotation.QuotationId.ToString(), out crntQuotationID);

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[19];
        //    array[0] = "spQuotation_InsertUpdate";
        //    array[1] = "@pQuotationId~" + Quotation.QuotationId;
        //    array[2] = "@pQuotationDate~" + Quotation.QuotationDate;
        //    array[3] = "@pQuotationMode~" + Quotation.QuotationMode;
        //    array[4] = "@pCategoryMasterId~" + Quotation.CategoryMasterId;
        //    array[5] = "@pAccountMasterId~" + Quotation.AccountMasterId;
        //    array[6] = "@pContactPersonName~" + Quotation.ContactPersonName;
        //    array[7] = "@pDistributorAccountMasterId~" + Quotation.DistributorAccountMasterId;
        //    array[8] = "@pRemarks~" + Quotation.Remarks;
        //    array[9] = "@pFilePath~" + QuotationFilePath;
        //    array[10] = "@pStatusId~" + Quotation.QuotationStatusId;
        //    array[11] = "@pUserId~" + Quotation.UserId;
        //    array[12] = "@pCompanyMasterId~" + Quotation.CompanyMasterId;
        //    array[13] = "@pBranchMasterId~" + Quotation.BranchMasterId;
        //    array[14] = "@pDivisionMasterId~" + Quotation.DivisionMasterId;
        //    array[15] = "@pModeOfCommunication~" + Quotation.ModeOfCommunication;
        //    array[16] = "@pFilePath2~" + QuotationFilePath2;
        //    array[17] = "@pFilePath3~" + QuotationFilePath3;
        //    array[18] = "@pFilePath4~" + QuotationFilePath4;

        //    string QuotationResult = "";
        //    if (crntQuotationID == 0)
        //    {
        //        QuotationResult = da.ExcNonQuery(ref array, true);
        //    }
        //    else
        //    {
        //        QuotationResult = da.ExcNonQuery(ref array, false);
        //    }

        //    if (QuotationResult.Length > 0 && QuotationResult.Contains("S :"))
        //    {
        //        if (crntQuotationID == 0)
        //        {
        //            Quotation.QuotationId = Convert.ToInt64(array[1]);
        //        }

        //        if (Quotation.QuotationDetails != null && Quotation.QuotationDetails.Count > 0)
        //        {
        //            foreach (var QuotationDetails in Quotation.QuotationDetails)
        //            {
        //                string[] detailsParams = new string[9];
        //                detailsParams[0] = "spQuotationDetails_InsertUpdate";
        //                detailsParams[1] = "@pQuotationDetailsId~" + QuotationDetails.QuotationDetailsId;
        //                detailsParams[2] = "@pQuotationId~" + Quotation.QuotationId;
        //                detailsParams[3] = "@pProductId~" + QuotationDetails.ProductId;
        //                detailsParams[4] = "@pQuantity~" + QuotationDetails.Quantity;
        //                detailsParams[5] = "@pRate~" + QuotationDetails.Rate;
        //                detailsParams[6] = "@pAmount~" + QuotationDetails.Amount;
        //                detailsParams[7] = "@pUserId~" + QuotationDetails.UserId;
        //                detailsParams[8] = "@pVisitStatus~" + QuotationDetails.VisitStatus;


        //                string detailsResult = da.ExcNonQuery(ref detailsParams, false);

        //                if (detailsResult.Length > 0 && !detailsResult.Contains("S :"))
        //                {
        //                    Quotation.Success = false;
        //                    Quotation.ReturnMessage = "Quotation details update failed: " + detailsResult;
        //                    return Quotation;
        //                }
        //            }
        //        }
        //        Quotation.Success = true;
        //        Quotation.ReturnMessage = "Quotation Add/Update Succesfully.";
        //        Quotation.FilePath = "";
        //    }
        //    else
        //    {
        //        Quotation.Success = false;
        //        Quotation.ReturnMessage = QuotationResult.ToString();
        //        Quotation.FilePath = "";
        //    }
        //    return Quotation;
        //}

        //[HttpPost]
        //[Route("api/Quotation/QuotationDetailsInsertUpdate")]
        //public QuotationDetails QuotationDetailsInsertUpdate([FromBody] QuotationDetails QuotationDetails)
        //{
        //    DataAccess da = new DataAccess();
        //    string[] array = new string[8];
        //    array[0] = "spQuotationDetails_InsertUpdate";
        //    array[1] = "@pQuotationDetailsId~" + QuotationDetails.QuotationDetailsId;
        //    array[2] = "@pQuotationId~" + QuotationDetails.QuotationId;
        //    array[3] = "@pProductId~" + QuotationDetails.ProductId;
        //    array[4] = "@pQuantity~" + QuotationDetails.Quantity;
        //    array[5] = "@pRate~" + QuotationDetails.Rate;
        //    array[6] = "@pAmount~" + QuotationDetails.Amount;
        //    array[7] = "@pUserId~" + QuotationDetails.UserId;


        //    string result = da.ExcNonQuery(ref array, true);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            QuotationDetails.QuotationDetailsId = Convert.ToInt64(array[1]);
        //            QuotationDetails.Success = true;
        //            QuotationDetails.ReturnMessage = "Quotation Details Add/Update Succesfully.";
        //        }
        //        else
        //        {
        //            QuotationDetails.Success = false;
        //            QuotationDetails.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return QuotationDetails;
        //}


        [HttpPost]
        [Route("api/Quotation/QuotationDelete")]
        public QuotationListDelete QuotationDelete([FromBody] QuotationListDelete quotationlistdelete)
        {
            if (quotationlistdelete == null)
            {
                quotationlistdelete = new QuotationListDelete();
            }
            Quotation myQuotationList = new Quotation();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(quotationlistdelete);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Quotation/QuotationDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllQuotation.QuotationDelete(quotationlistdelete);
                if (result != null && result.Data != null)
                {
                    return (result.Data as QuotationListDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return quotationlistdelete;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[4];
        //    array[0] = "spQuotation_Delete";
        //    array[1] = "@pQuotationId~" + Quotation.QuotationId;
        //    array[2] = "@pUserId~" + Quotation.UserId;
        //    array[3] = "@pRemarks~" + Quotation.Remarks;
        //    string result = da.ExcNonQuery(ref array, false);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            Quotation.Success = true;
        //            Quotation.ReturnMessage = "Quotation Deleted Succesfully.";
        //        }
        //        else
        //        {
        //            Quotation.Success = false;
        //            Quotation.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return Quotation;
        //}

        [HttpPost]
        [Route("api/Quotation/QuotationDetailsDelete")]
        public QuotationDetails QuotationDetailsDelete([FromBody] QuotationDetails quotationdetailsdelete)
        {
            if (quotationdetailsdelete == null)
            {
                quotationdetailsdelete = new QuotationDetails();
            }
            Quotation myQuotationList = new Quotation();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(quotationdetailsdelete);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/QuotationDetails/QuotationDetailsDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllQuotation.QuotationDetailsDelete(quotationdetailsdelete);
                if (result != null && result.Data != null)
                {
                    return (result.Data as QuotationDetails);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return quotationdetailsdelete;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[3];
        //    array[0] = "spQuotationDetails_Delete";
        //    array[1] = "@pQuotationDetailsId~" + QuotationDetails.QuotationDetailsId;
        //    array[2] = "@pUserId~" + QuotationDetails.UserId;
        //    string result = da.ExcNonQuery(ref array, false);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            QuotationDetails.Success = true;
        //            QuotationDetails.ReturnMessage = "Quotation Details Deleted Succesfully.";
        //        }
        //        else
        //        {
        //            QuotationDetails.Success = false;
        //            QuotationDetails.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return QuotationDetails;
        //}

        [HttpPost]
        [Route("api/Quotation/QuotationEntryListGet")]
        public List<QuotationEntryListGet> QuotationEntryListGet([FromBody] QuotationListGet quotationlistget)
        {
            if (quotationlistget == null)
            {
                quotationlistget = new QuotationListGet();
            }
            List<Quotation> myQuotationList = new List<Quotation>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(quotationlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Quotation/QuotationEntryListGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                quotationlistget.FromDate = quotationlistget.FromDate.ToDateConvertYYYYMMDD();
                quotationlistget.ToDate = quotationlistget.ToDate.ToDateConvertYYYYMMDD();

                var result = bllQuotation.QuotationEntryListGet(quotationlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<QuotationEntryListGet>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<QuotationEntryListGet>());
        }

        [HttpPost]
        [Route("api/Quotation/QuotationDetailsGet")]
        public List<Quotation> QuotationDetailsGet([FromBody] QuotationListDetails quotationlistget)
        {
            if (quotationlistget == null)
            {
                quotationlistget = new QuotationListDetails();
            }
            quotationlistget.ParameterString ??= string.Empty;
            List<Quotation> myQuotationList = new List<Quotation>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(quotationlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Quotation/QuotationDetailsGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllQuotation.QuotationDetailsGet(quotationlistget);
                var list = (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                    ? (result.Data as List<Quotation>) ?? new List<Quotation>()
                    : new List<Quotation>();

                var connStr = GetClaimsValue(SessionValue.connectionString.ToString());
                var udfData = new FieldForceWeb.BLL.ControlSettingMaster.BLLControlSettingMaster()
                    .GetHeaderUdf("Quotation", "QuotationId", quotationlistget.QuotationId, connStr);
                if (udfData != null && udfData.Count > 0)
                {
                    if (list.Count == 0)
                    {
                        list.Add(new Quotation { QuotationId = quotationlistget.QuotationId, UdfData = udfData });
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
            return (new List<Quotation>());
        }

        [HttpPost]
        [Route("api/Quotation/QuotationPendingDetailsGet")]
        public List<QuotationPendingGet> QuotationPendingDetailsGet([FromBody] QuotationPendingList ordergetlistget)
        {
            if (ordergetlistget == null)
            {
                ordergetlistget = new QuotationPendingList();
            }
            List<QuotationPendingGet> myOrderList = new List<QuotationPendingGet>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(ordergetlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Quotation/QuotationPendingDetailsGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllQuotation.QuotationPendingDetailsGet(ordergetlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<QuotationPendingGet>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<QuotationPendingGet>());
        }
        #endregion
    }
}
