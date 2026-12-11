using FieldForceWeb.Helper;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using System.Net;
using System.Data;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLQuotation
    {
        #region Private Variable

        IRP_Quotation rp_Quotation;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLQuotation()
        {
            rp_Quotation = new RP_Quotation();
        }
        public BLLQuotation(SqlDbConnection context)
        {
            rp_Quotation = new RP_Quotation(context);
        }

        #endregion

        #region Public Method
        public StatusCode GetQuotationList(QuotationListGet quotationgetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Quotation.GetQuotationList(quotationgetlistget, connectionString);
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
        public StatusCode GetQuotationDetails(QuotationListDetails quotationlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                List<Quotation> lstQuotation = new List<Quotation>();
                DataSet dsresult = rp_Quotation.GetQuotationDetails(quotationlistget, connectionString);

                if (dsresult != null && dsresult.Tables.Count > 0)
                {
                    if (dsresult.Tables.Count > 1)
                    {                        
                        for (int row = 0; row < dsresult.Tables[0].Rows.Count; row++)
                        {
                            Quotation objQuotation = new Quotation();
                            List<QuotationDetails> lstQuotationDetails = new List<QuotationDetails>();
                            long lngQuotationId = Convert.ToInt64(dsresult.Tables[0].Rows[row]["QuotationId"].ToString());

                            if (dsresult.Tables[0].Columns.Contains("QuotationId"))
                            {
                                var headerRows = dsresult.Tables[0].Select("QuotationId = " + lngQuotationId);
                                if (headerRows.Any())
                                {
                                    objQuotation = headerRows.CopyToDataTable().ConvertToModel<Quotation>();
                                }
                            }

                            if (dsresult.Tables[1].Columns.Contains("QuotationId"))
                            {
                                var detailRows = dsresult.Tables[1].Select("QuotationId = " + lngQuotationId);
                                if (detailRows.Any())
                                {
                                    lstQuotationDetails = detailRows.CopyToDataTable().ConvertToList<QuotationDetails>();
                                }
                            }
                            else if (dsresult.Tables[1].Rows.Count > 0)
                            {
                                lstQuotationDetails = dsresult.Tables[1].ConvertToList<QuotationDetails>();
                            }

                            objQuotation.QuotationDetails = lstQuotationDetails;
                            lstQuotation.Add(objQuotation);
                        }
                    }
                    else
                    {
                        Quotation objQuotation = new Quotation();                       
                        DataTable dtrowQuotation = new DataTable();
                        dtrowQuotation = dsresult.Tables[0].Clone();
                        dtrowQuotation.Rows.Add(dsresult.Tables[0].Rows[0]);
                        objQuotation = dtrowQuotation.ConvertToModel<Quotation>();
                        objQuotation.QuotationDetails = new List<QuotationDetails>();
                        lstQuotation.Add(objQuotation);
                    }
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = lstQuotation;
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
        public StatusCode QuotationInsertUpdate(Quotation quotation)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                #region File Path set
                string QuotationFilePath = string.Empty;
                if (quotation != null && quotation.FilePath != null)
                {
                    if (quotation.FilePath != "")
                    {                        
                        if (quotation.FilePath.Contains("QuotationFilePath") || quotation.FilePath.Contains("InquiryFilePath"))
                        {
                            quotation.FilePath = quotation.FilePath.Replace(Helpers.BaseAPIPathURL + "/", "");
                            quotation.FilePath = quotation.FilePath;
                        }
                        else
                        {
                            quotation.FilePath = GetQuotationFilePath(quotation.FilePath);
                        }
                    }
                }
                string QuotationFilePath2 = string.Empty;
                if (quotation != null && quotation.FilePath2 != null)
                {
                    if (quotation.FilePath2 != "")
                    {
                        if (quotation.FilePath2.Contains("QuotationFilePath") || quotation.FilePath2.Contains("InquiryFilePath"))
                        {
                            quotation.FilePath2 = quotation.FilePath2.Replace(Helpers.BaseAPIPathURL + "/", "");
                            quotation.FilePath2 = quotation.FilePath2;
                        }
                        else
                        {
                            quotation.FilePath2 = GetQuotationFilePath(quotation.FilePath2);
                        }
                    }
                }
                string QuotationFilePath3 = string.Empty;
                if (quotation != null && quotation.FilePath3 != null)
                {
                    if (quotation.FilePath3 != "")
                    {
                        if (quotation.FilePath3.Contains("QuotationFilePath") || quotation.FilePath3.Contains("InquiryFilePath"))
                        {
                            quotation.FilePath3 = quotation.FilePath3.Replace(Helpers.BaseAPIPathURL + "/", "");
                            quotation.FilePath3 = quotation.FilePath3;
                        }
                        else
                        {
                            quotation.FilePath3 = GetQuotationFilePath(quotation.FilePath3);
                        }
                    }
                }
                string QuotationFilePath4 = string.Empty;
                if (quotation != null && quotation.FilePath4 != null)
                {
                    if (quotation.FilePath4 != "")
                    {
                        if (quotation.FilePath4.Contains("QuotationFilePath") || quotation.FilePath4.Contains("InquiryFilePath"))
                        {
                            quotation.FilePath4 = quotation.FilePath4.Replace(Helpers.BaseAPIPathURL + "/", "");
                            quotation.FilePath4 = quotation.FilePath4;
                        }
                        else
                        {
                            quotation.FilePath4 = GetQuotationFilePath(quotation.FilePath4);
                        }
                    }
                }
                #endregion
                rp_Quotation = new RP_Quotation(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                quotation.QuotationId = rp_Quotation.QuotationInsertUpdate(quotation, connectionString);
                if (quotation.QuotationId == 0)
                {
                    context.RollbackTransaction();
                    quotation.Success = false;
                    quotation.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = quotation;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "quotation406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }

                if (quotation.QuotationDetails != null && quotation.QuotationDetails.Count > 0)
                {
                    for (int row = 0; row < quotation.QuotationDetails.Count; row++)
                    {
                        if (quotation.QuotationDetails[row].Quantity > 0)
                        {
                            try
                            {
                                quotation.QuotationDetails[row].QuotationId = quotation.QuotationId;
                                QuotationDetails quotationDetails = quotation.QuotationDetails[row] as QuotationDetails;
                                if (quotation.QuotationDetails[row].QuotationDetailsId == 0 && quotation.QuotationDetails[row].CurentDocumentDetailsId > 0)
                                {
                                    quotation.QuotationDetails[row].QuotationDetailsId = quotation.QuotationDetails[row].CurentDocumentDetailsId;
                                }
                                quotation.QuotationDetails[row].QuotationDetailsId = rp_Quotation.QuotationDetailsInsertUpdate(quotationDetails, connectionString, context);
                                if (quotation.QuotationDetails[row].QuotationDetailsId == 0)
                                {
                                    context.RollbackTransaction();
                                    quotation.Success = false;
                                    quotation.ReturnMessage = "Something went wrong. Please contact the administration.";
                                    statusCode.Data = quotation;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Something went wrong. Please contact the administration.";
                                    statusCode.Error.Code = "quotation406";
                                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                                    return statusCode;
                                }

                                if (quotation.QuotationDetails[row].QuotationDetailsId == -1)
                                {
                                    context.RollbackTransaction();
                                    quotation.Success = false;
                                    quotation.ReturnMessage = "Can not create Quotation more then Inquiry quantity.";
                                    statusCode.Data = quotation;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Can not create Quotation more then Inquiry quantity.";
                                    statusCode.Error.Code = "quotation406";
                                    statusCode.Error.Message = "Can not create Quotation more then Inquiry quantity.";
                                    return statusCode;
                                }
                            }
                            catch (Exception ex)
                            {
                                if (!(ex.Message.Contains("S :")))
                                {
                                    context.RollbackTransaction();
                                    quotation.Success = false;
                                    quotation.ReturnMessage = ex.Message.ToString();
                                    statusCode.Data = quotation;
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
                            if (quotation.QuotationDetails[row].QuotationDetailsId == 0 && quotation.QuotationDetails[row].CurentDocumentDetailsId > 0)
                            {
                                quotation.QuotationDetails[row].QuotationDetailsId = quotation.QuotationDetails[row].CurentDocumentDetailsId;
                            }
                            if (quotation.QuotationDetails[row].QuotationDetailsId > 0)
                            {
                                decimal mInquiryDetailsId = rp_Quotation.QuotationDetailsDelete(quotation.QuotationDetails[row], connectionString);
                                if (mInquiryDetailsId == 0)
                                {
                                    context.RollbackTransaction();
                                    quotation.Success = false;
                                    quotation.ReturnMessage = "Something went wrong. Please contact the administration.";
                                    statusCode.Data = quotation;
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

                context.CommitTransaction();

                quotation.Success = true;
                quotation.ReturnMessage = "Quotation Add/Update Succesfully.";
                statusCode.Data = quotation;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Quotation Add/Update Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    quotation.QuotationId = Convert.ToInt64(0);
                    quotation.Success = true;
                    quotation.ReturnMessage = "Quotation Add/Update Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = quotation;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Quotation Add/Update Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    quotation.Success = false;
                    quotation.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = quotation;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode QuotationDelete(QuotationListDelete quotationlistdelete)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Quotation = new RP_Quotation(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                quotationlistdelete.QuotationId = rp_Quotation.QuotationDelete(quotationlistdelete, connectionString);
                if (quotationlistdelete.QuotationId == 0)
                {
                    quotationlistdelete.Success = false;
                    quotationlistdelete.ReturnMessage = "Something went wrong. Please contact the administration.";
                    quotationlistdelete.QuotationId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "QUOTATION406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                quotationlistdelete.Success = true;
                quotationlistdelete.ReturnMessage = "Quotation Deleted Succesfully.";
                statusCode.Data = quotationlistdelete;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Quotation Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    quotationlistdelete.Success = true;
                    quotationlistdelete.ReturnMessage = "Quotation Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = quotationlistdelete;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Quotation Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    quotationlistdelete.Success = false;
                    quotationlistdelete.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = quotationlistdelete;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode QuotationDetailsDelete(QuotationDetails quotationdetailsdelete)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Quotation = new RP_Quotation(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                quotationdetailsdelete.QuotationDetailsId = rp_Quotation.QuotationDetailsDelete(quotationdetailsdelete, connectionString);
                if (quotationdetailsdelete.QuotationDetailsId == 0)
                {
                    quotationdetailsdelete.Success = false;
                    quotationdetailsdelete.ReturnMessage = "Something went wrong. Please contact the administration.";
                    quotationdetailsdelete.QuotationDetailsId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "Quotation406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                quotationdetailsdelete.Success = true;
                quotationdetailsdelete.ReturnMessage = "Quotation Deleted Succesfully.";
                statusCode.Data = quotationdetailsdelete;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Quotation Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    quotationdetailsdelete.Success = true;
                    quotationdetailsdelete.ReturnMessage = "Quotation Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = quotationdetailsdelete;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Quotation Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    quotationdetailsdelete.Success = false;
                    quotationdetailsdelete.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = quotationdetailsdelete;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode QuotationEntryListGet(QuotationListGet quotationgetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Quotation.QuotationEntryListGet(quotationgetlistget, connectionString);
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
        public StatusCode QuotationDetailsGet(QuotationListDetails quotationlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                List<Quotation> lstQuotation = new List<Quotation>();
                DataSet dsresult = rp_Quotation.QuotationDetailsGet(quotationlistget, connectionString);

                if (dsresult != null && dsresult.Tables.Count > 0)
                {
                    if (dsresult.Tables.Count > 1)
                    {
                        for (int row = 0; row < dsresult.Tables[0].Rows.Count; row++)
                        {
                            Quotation objQuotation = new Quotation();
                            List<QuotationDetails> lstQuotationDetails = new List<QuotationDetails>();
                            long lngQuotationId = Convert.ToInt64(dsresult.Tables[0].Rows[row]["QuotationId"].ToString());

                            if (dsresult.Tables[0].Columns.Contains("QuotationId"))
                            {
                                var headerRows = dsresult.Tables[0].Select("QuotationId = " + lngQuotationId);
                                if (headerRows.Any())
                                {
                                    objQuotation = headerRows.CopyToDataTable().ConvertToModel<Quotation>();
                                }
                            }

                            if (dsresult.Tables[1].Columns.Contains("QuotationId"))
                            {
                                var detailRows = dsresult.Tables[1].Select("QuotationId = " + lngQuotationId);
                                if (detailRows.Any())
                                {
                                    lstQuotationDetails = detailRows.CopyToDataTable().ConvertToList<QuotationDetails>();
                                }
                            }
                            else if (dsresult.Tables[1].Rows.Count > 0)
                            {
                                lstQuotationDetails = dsresult.Tables[1].ConvertToList<QuotationDetails>();
                            }

                            objQuotation.QuotationDetails = lstQuotationDetails;
                            lstQuotation.Add(objQuotation);
                        }
                    }
                    else if (dsresult.Tables[0].Rows.Count > 0)
                    {
                        DataTable dtrowQuotation = dsresult.Tables[0].Clone();
                        dtrowQuotation.ImportRow(dsresult.Tables[0].Rows[0]);
                        Quotation objQuotation = dtrowQuotation.ConvertToModel<Quotation>();
                        objQuotation.QuotationDetails = dsresult.Tables[0]
                            .ConvertToList<QuotationDetails>()
                            .Where(d => d.ProductId > 0)
                            .ToList();
                        lstQuotation.Add(objQuotation);
                    }
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = lstQuotation;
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
        public StatusCode QuotationPendingDetailsGet(QuotationPendingList ordergetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Quotation.QuotationPendingDetailsGet(ordergetlistget, connectionString);
                if (result != null && result.Count > 0)
                {
                    for (int row = 0; row < result.Count; row++)
                    {
                        if (result[row].PreviousDocumentId > 0)
                        {
                            ordergetlistget.QuotationId = result[row].PreviousDocumentId;
                            result[row].OrderDetails = rp_Quotation.QuotationPendingDetailsGetByIdWise(ordergetlistget, connectionString);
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

        #endregion

        #region "Public/Private Functions"
        private string GetQuotationFilePath(string QuotationFilePathString)
        {
            string QuotationFilePath = "";

            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            QuotationFilePath = Path.Combine(Helpers.QuotationFilePath, myfilename + ".jpeg");
            //QuotationFilePath = Helpers.QuotationFilePath + myfilename + ".jpeg";
            //string filepath = Helpers.QuotationFilePath + myfilename + ".jpeg";
            string accountReturnFilePath = QuotationFilePath.Replace(@"wwwroot/", "");
            if (QuotationFilePathString == "" || QuotationFilePathString.ToLower() == "string")
            {
                accountReturnFilePath = "";
            }
            else
            {
                QuotationFilePathString = QuotationFilePathString.Substring(QuotationFilePathString.IndexOf(',') + 1);
                var bytess = Convert.FromBase64String(QuotationFilePathString);
                using (var imageFile = new FileStream(QuotationFilePath, FileMode.Create))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            var pathToRemove = Helpers.UserPhotosPath;
            if (QuotationFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            pathToRemove = Helpers.BaseAPIPathURL;
            if (QuotationFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            return accountReturnFilePath;
        }
        #endregion

    }
}
