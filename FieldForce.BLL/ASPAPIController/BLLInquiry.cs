using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using System.Data;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLInquiry 
    {
        #region Private Variable

        IRP_Inquiry rp_Inquiry;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLInquiry()
        {
            rp_Inquiry = new RP_Inquiry();
        }
        public BLLInquiry(SqlDbConnection context)
        {
            rp_Inquiry = new RP_Inquiry(context);
        }

        #endregion

        #region Public Method

        public StatusCode GetInquiryList(InquiryListGet inquirygetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Inquiry.GetInquiryList(inquirygetlistget, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetInquiryDetails(InquiryListDetails inquirygetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Inquiry.GetInquiryDetails(inquirygetlistget, connectionString);
                if (result != null && result.Count > 0)
                {
                    for (int row = 0; row < result.Count; row++)
                    {                       
                        var resultDetails = rp_Inquiry.GetInquiryProductDetails(inquirygetlistget, connectionString);
                        if (resultDetails != null && resultDetails.Count > 0)
                        {
                            result[row].InquiryDetails = resultDetails;
                        }
                    }
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode InquiryInsertUpdate(Inquiry inquiry)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                #region File Path set

                string accountMasterFilePath1 = string.Empty;
                if (inquiry != null && inquiry.FilePath != null)
                {
                    if (inquiry.FilePath != "")
                    {
                        if (inquiry.FilePath.Contains("InquiryFilePath"))
                        {
                            inquiry.FilePath = inquiry.FilePath.Replace(Helpers.BaseAPIPathURL + "/", "");
                            accountMasterFilePath1 = inquiry.FilePath;
                        }
                        else
                        {
                            accountMasterFilePath1 = GetInquiryFilePath(inquiry.FilePath);
                        }
                    }
                }
                inquiry.FilePath = accountMasterFilePath1;
                string accountMasterFilePath2 = string.Empty;
                if (inquiry != null && inquiry.FilePath2 != null)
                {
                    if (inquiry.FilePath2 != "")
                    {
                        if (inquiry.FilePath2.Contains("InquiryFilePath"))
                        {
                            inquiry.FilePath2 = inquiry.FilePath2.Replace(Helpers.BaseAPIPathURL + "/", "");
                            accountMasterFilePath2 = inquiry.FilePath2;
                        }
                        else
                        {
                            accountMasterFilePath2 = GetInquiryFilePath(inquiry.FilePath2);
                        }
                    }
                }
                inquiry.FilePath2 = accountMasterFilePath2;
                string accountMasterFilePath3 = string.Empty;
                if (inquiry != null && inquiry.FilePath3 != null)
                {
                    if (inquiry.FilePath3 != "")
                    {
                        if (inquiry.FilePath3.Contains("InquiryFilePath"))
                        {
                            inquiry.FilePath3 = inquiry.FilePath3.Replace(Helpers.BaseAPIPathURL + "/", "");
                            accountMasterFilePath3 = inquiry.FilePath3;
                        }
                        else
                        {
                            accountMasterFilePath3 = GetInquiryFilePath(inquiry.FilePath3);
                        }
                    }
                }
                inquiry.FilePath3 = accountMasterFilePath3;
                string accountMasterFilePath4 = string.Empty;
                if (inquiry != null && inquiry.FilePath4 != null)
                {
                    if (inquiry.FilePath4 != "")
                    {
                        if (inquiry.FilePath4.Contains("InquiryFilePath"))
                        {

                            inquiry.FilePath4 = inquiry.FilePath4.Replace(Helpers.BaseAPIPathURL + "/", "");
                            accountMasterFilePath4 = inquiry.FilePath4;
                        }
                        else
                        {
                            accountMasterFilePath4 = GetInquiryFilePath(inquiry.FilePath4);
                        }
                    }
                }
                inquiry.FilePath4 = accountMasterFilePath4;

                #endregion
                rp_Inquiry = new RP_Inquiry(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                inquiry.InquiryId = rp_Inquiry.InquiryInsertUpdate(inquiry, connectionString);
                if (inquiry.InquiryId == 0)
                {
                    context.RollbackTransaction();
                    inquiry.Success = false;
                    inquiry.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = inquiry;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }

                if (inquiry.InquiryDetails != null && inquiry.InquiryDetails.Count > 0)
                {
                    for (int row = 0; row < inquiry.InquiryDetails.Count; row++)
                    {
                        if (inquiry.InquiryDetails[row].Quantity > 0)
                        {
                            try
                            {
                                inquiry.InquiryDetails[row].InquiryId = inquiry.InquiryId;
                                InquiryDetails inquiryDetails = inquiry.InquiryDetails[row] as InquiryDetails;
                                if(inquiry.InquiryDetails[row].InquiryDetailsId == 0 && inquiry.InquiryDetails[row].CurentDocumentDetailsId > 0)
                                {
                                    inquiry.InquiryDetails[row].InquiryDetailsId = inquiry.InquiryDetails[row].CurentDocumentDetailsId;
                                }
                                inquiry.InquiryDetails[row].InquiryDetailsId = rp_Inquiry.InquiryDetailsInsertUpdate(inquiryDetails, connectionString, context);
                                if (inquiry.InquiryDetails[row].InquiryDetailsId == 0)
                                {
                                    context.RollbackTransaction();
                                    inquiry.Success = false;
                                    inquiry.ReturnMessage = "Something went wrong. Please contact the administration.";
                                    statusCode.Data = inquiry;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Something went wrong. Please contact the administration.";
                                    statusCode.Error.Code = "INQRYR406";
                                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                                    return statusCode;
                                }

                            }
                            catch (Exception ex)
                            {
                                if (!(ex.Message.Contains("S :")))
                                {
                                    context.RollbackTransaction();
                                    inquiry.Success = false;
                                    inquiry.ReturnMessage = ex.Message.ToString();
                                    statusCode.Data = inquiry;
                                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                                    statusCode.Error = new Error();
                                    statusCode.Error.GetExceptionError(ex.Message);
                                    ExceptionLog.WriteErrorLog(ex);
                                    return statusCode;
                                }
                            }
                        }
                        else
                        {
                            if (inquiry.InquiryDetails[row].InquiryDetailsId == 0 && inquiry.InquiryDetails[row].CurentDocumentDetailsId > 0)
                            {
                                inquiry.InquiryDetails[row].InquiryDetailsId = inquiry.InquiryDetails[row].CurentDocumentDetailsId;
                            }
                            if (inquiry.InquiryDetails[row].InquiryDetailsId > 0)
                            {                                
                                decimal mInquiryDetailsId = rp_Inquiry.InquiryDetailsDelete(inquiry.InquiryDetails[row], connectionString);
                                if (mInquiryDetailsId == 0)
                                {
                                    context.RollbackTransaction();
                                    inquiry.Success = false;
                                    inquiry.ReturnMessage = "Something went wrong. Please contact the administration.";
                                    statusCode.Data = inquiry;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Something went wrong. Please contact the administration.";
                                    statusCode.Error.Code = "INQRYR406";
                                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                                    return statusCode;
                                }
                            }
                        }
                    }
                }
                else
                {
                    context.RollbackTransaction();
                    inquiry.Success = false;
                    inquiry.ReturnMessage = "At least one piece of information is required.";
                    statusCode.Data = inquiry;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "At least one piece of information is required.";
                    statusCode.Error.Code = "INQRYR406";
                    statusCode.Error.Message = "At least one piece of information is required.";
                    return statusCode;
                }
                context.CommitTransaction();

                inquiry.Success = true;
                inquiry.ReturnMessage = "Inquiry Add/Update Succesfully.";
                statusCode.Data = inquiry;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Inquiry Add/Update Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    inquiry.InquiryId = Convert.ToInt64(0);
                    inquiry.Success = true;
                    inquiry.ReturnMessage = "Inquiry Add/Update Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = inquiry;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Inquiry Add/Update Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    inquiry.Success = false;
                    inquiry.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = inquiry;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        //public StatusCode InquiryDetailsInsertUpdate(InquiryDetails inquiryDetails)
        //{
        //    SqlDbConnection context = new SqlDbConnection();
        //    StatusCode statusCode = new StatusCode();
        //    string msgg = "Added";
        //    try
        //    {
        //        if (inquiryDetails.InquiryDetailsId > 0)
        //        {
        //            msgg = "Updated";
        //        }
        //        rp_Dropdown = new RP_Inquiry(context);
        //        context.BeginTransaction(connectionString, IsolationLevel.Serializable);
        //        inquiryDetails.InquiryDetailsId = rp_Dropdown.InquiryDetailsInsertUpdate(inquiryDetails, connectionString);
        //        if (inquiryDetails.InquiryDetailsId == 0)
        //        {
        //            context.RollbackTransaction();
        //            inquiryDetails.Success = false;
        //            inquiryDetails.ReturnMessage = "Something went wrong. Please contact the administration.";
        //            statusCode.Data = inquiryDetails;
        //            statusCode.Code = (int)HttpStatusCode.NotAcceptable;
        //            statusCode.Message = "Something went wrong. Please contact the administration.";
        //            statusCode.Error.Code = "ACCNTMASTR406";
        //            statusCode.Error.Message = "Something went wrong. Please contact the administration.";
        //            return statusCode;
        //        }
        //        context.CommitTransaction();

        //        inquiryDetails.Success = true;
        //        inquiryDetails.ReturnMessage = "Account " + msgg + " Succesfully.";
        //        statusCode.Data = inquiryDetails;
        //        statusCode.Code = (int)HttpStatusCode.OK;
        //        statusCode.Message = "Account " + msgg + " Succesfully.";

        //    }
        //    catch (Exception ex)
        //    {
        //        if (ex.Message.Contains("S :"))
        //        {
        //            inquiryDetails.InquiryDetailsId = Convert.ToInt64(0);
        //            inquiryDetails.Success = true;
        //            inquiryDetails.ReturnMessage = "Account " + msgg + " Succesfully.";
        //            context.CommitTransaction();
        //            statusCode.Data = inquiryDetails;
        //            statusCode.Code = (int)HttpStatusCode.OK;
        //            statusCode.Message = "Account " + msgg + " Succesfully.";
        //        }
        //        else
        //        {
        //            context.RollbackTransaction();
        //            inquiryDetails.Success = false;
        //            inquiryDetails.ReturnMessage = ex.Message.ToString();
        //            statusCode.Data = inquiryDetails;
        //            statusCode.Code = (int)HttpStatusCode.InternalServerError;
        //            statusCode.Error = new Error();
        //            statusCode.Error.GetExceptionError(ex.Message);
        //            ExceptionLog.WriteErrorLog(ex);
        //        }
        //    }
        //    return statusCode;
        //}
        public StatusCode InquiryDelete(InquiryListDelete inquirylistdelete)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Inquiry = new RP_Inquiry(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                inquirylistdelete.InquiryId = rp_Inquiry.InquiryDelete(inquirylistdelete, connectionString);
                if (inquirylistdelete.InquiryId == 0)
                {
                    inquirylistdelete.Success = false;
                    inquirylistdelete.ReturnMessage = "Something went wrong. Please contact the administration.";
                    inquirylistdelete.InquiryId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "INQRYMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                inquirylistdelete.Success = true;
                inquirylistdelete.ReturnMessage = "Inquiry Deleted Succesfully.";
                statusCode.Data = inquirylistdelete;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Inquiry Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    inquirylistdelete.Success = true;
                    inquirylistdelete.ReturnMessage = "Inquiry Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = inquirylistdelete;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Inquiry Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    inquirylistdelete.Success = false;
                    inquirylistdelete.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = inquirylistdelete;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode InquiryDetailsDelete(InquiryDetails inquirydetailsdelete)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Inquiry = new RP_Inquiry(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                inquirydetailsdelete.InquiryDetailsId = rp_Inquiry.InquiryDetailsDelete(inquirydetailsdelete, connectionString);
                if (inquirydetailsdelete.InquiryDetailsId == 0)
                {
                    inquirydetailsdelete.Success = false;
                    inquirydetailsdelete.ReturnMessage = "Something went wrong. Please contact the administration.";
                    inquirydetailsdelete.InquiryDetailsId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "inquiry406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                inquirydetailsdelete.Success = true;
                inquirydetailsdelete.ReturnMessage = "Inquiry Details Deleted Succesfully.";
                statusCode.Data = inquirydetailsdelete;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Inquiry Details Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    inquirydetailsdelete.Success = true;
                    inquirydetailsdelete.ReturnMessage = "Inquiry Details Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = inquirydetailsdelete;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Inquiry Details Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    inquirydetailsdelete.Success = false;
                    inquirydetailsdelete.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = inquirydetailsdelete;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode GetEntryInquiryList(InquiryListGet inquirygetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Inquiry.GetEntryInquiryList(inquirygetlistget, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode InquiryDetailsGet(InquiryListDetails inquirygetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Inquiry.InquiryDetailsGet(inquirygetlistget, connectionString);
                if (result != null && result.Count > 0)
                {
                    for (int row = 0; row < result.Count; row++)
                    {
                        var resultDetails = rp_Inquiry.GetInquiryProductDetails(inquirygetlistget, connectionString);
                        if (resultDetails != null && resultDetails.Count > 0)
                        {
                            result[row].InquiryDetails = resultDetails;
                        }
                    }
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }

        public StatusCode InquiryPendingGet(InquiryListDetails inquirylistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                List<Quotation> lstInquiry = new List<Quotation>();
                DataSet dsresult = rp_Inquiry.InquiryPendingGet(inquirylistget, connectionString);

                if (dsresult != null && dsresult.Tables.Count > 0)
                {
                    if (dsresult.Tables.Count > 1)
                    {
                        for (int row = 0; row < dsresult.Tables[0].Rows.Count; row++)
                        {
                            Quotation objInquiry = new Quotation();
                            List<QuotationDetails> lstInquiryDetails = new List<QuotationDetails>();
                            long lngInquiryId = Convert.ToInt64(dsresult.Tables[0].Rows[row]["InquiryId"].ToString());

                            if (dsresult.Tables[0].Select("InquiryId = " + lngInquiryId).Any())
                            {
                                DataTable dtQuotDetails = dsresult.Tables[0].Select("InquiryId = " + lngInquiryId).CopyToDataTable();
                                objInquiry = dtQuotDetails.ConvertToModel<Quotation>();
                            }

                            if (dsresult.Tables[1].Select("InquiryId = " + lngInquiryId).Any())
                            {
                                DataTable dtQuotDetails = dsresult.Tables[1].Select("InquiryId = " + lngInquiryId).CopyToDataTable();
                                lstInquiryDetails = dtQuotDetails.ConvertToList<QuotationDetails>();
                            }

                            objInquiry.QuotationDetails = lstInquiryDetails;
                            lstInquiry.Add(objInquiry);
                        }
                    }
                    else
                    {
                        Quotation objInquiry = new Quotation();
                        DataTable dtrowInquiry = new DataTable();
                        dtrowInquiry = dsresult.Tables[0].Clone();
                        dtrowInquiry.Rows.Add(dsresult.Tables[0].Rows[0]);
                        objInquiry = dtrowInquiry.ConvertToModel<Quotation>();
                        objInquiry.QuotationDetails = new List<QuotationDetails>();
                        lstInquiry.Add(objInquiry);
                    }
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = lstInquiry;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        #endregion

        #region "Public/Private Functions"
        private string GetInquiryFilePath(string InquiryFilePathString)
        {
            string InquiryFilePath = "";
            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            InquiryFilePath = Path.Combine(Helpers.InquiryFilePath, myfilename + ".jpeg");
            string accountReturnFilePath = InquiryFilePath.Replace(@"wwwroot/", "");
            if (InquiryFilePathString == "" || InquiryFilePathString.ToLower() == "string")
            {
                accountReturnFilePath = "";
            }
            else
            {
                InquiryFilePathString = InquiryFilePathString.Substring(InquiryFilePathString.IndexOf(',') + 1);
                var bytess = Convert.FromBase64String(InquiryFilePathString);
                using (var imageFile = new FileStream(InquiryFilePath, FileMode.Create))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            var pathToRemove = Helpers.UserPhotosPath;
            if (InquiryFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            pathToRemove = Helpers.BaseAPIPathURL;
            if (InquiryFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            return accountReturnFilePath;

        }
        #endregion
    }
}
