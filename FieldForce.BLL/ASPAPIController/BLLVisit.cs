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
using FieldForceWeb.Repository.Services.Dropdown;
using FieldForceWeb.Repository.ServiceContracts.Dropdown;
using FieldForceWeb.Model.Master;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLVisit
    {
        #region Private Variable

        IRP_Visit rp_Visit;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLVisit()
        {
            rp_Visit = new RP_Visit();
        }
        public BLLVisit(SqlDbConnection context)
        {
            rp_Visit = new RP_Visit(context);
        }

        #endregion

        #region Public Method

        public StatusCode VisitInsertUpdate(VisitMasterInsertUpdate visit)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                #region File Path set

                string visitDetailsFilePath1 = string.Empty;
                if (visit != null && visit.FilePath != null)
                {
                    if (visit.FilePath != "")
                    {
                        if (visit.FilePath.Contains("VisitDocumentPath"))
                        {
                            visit.FilePath = visit.FilePath.Replace(Helpers.BaseAPIPathURL + "/", "");
                            visitDetailsFilePath1 = visit.FilePath;
                        }
                        else
                        {
                            visitDetailsFilePath1 = GetVisitDocumentPath(visit.FilePath);
                        }
                    }
                }
                visit.FilePath = visitDetailsFilePath1;

                string visitDetailsFilePath2 = string.Empty;
                if (visit != null && visit.FilePath2 != null)
                {
                    if (visit.FilePath2 != "")
                    {
                        if (visit.FilePath2.Contains("VisitDocumentPath"))
                        {
                            visit.FilePath2 = visit.FilePath2.Replace(Helpers.BaseAPIPathURL + "/", "");
                            visitDetailsFilePath2 = visit.FilePath2;
                        }
                        else
                        {
                            visitDetailsFilePath2 = GetVisitDocumentPath(visit.FilePath2);
                        }
                    }
                }
                visit.FilePath2 = visitDetailsFilePath2;

                string visitDetailsFilePath3 = string.Empty;
                if (visit != null && visit.FilePath3 != null)
                {
                    if (visit.FilePath3 != "")
                    {
                        if (visit.FilePath3.Contains("VisitDocumentPath"))
                        {
                            visit.FilePath3 = visit.FilePath3.Replace(Helpers.BaseAPIPathURL + "/", "");
                            visitDetailsFilePath3 = visit.FilePath3;
                        }
                        else
                        {
                            visitDetailsFilePath3 = GetVisitDocumentPath(visit.FilePath3);
                        }
                    }
                }
                visit.FilePath3 = visitDetailsFilePath3;

                string visitDetailsFilePath4 = string.Empty;
                if (visit != null && visit.FilePath4 != null)
                {
                    if (visit.FilePath4 != "")
                    {
                        if (visit.FilePath4.Contains("VisitDocumentPath"))
                        {
                            visit.FilePath4 = visit.FilePath4.Replace(Helpers.BaseAPIPathURL + "/", "");
                            visitDetailsFilePath4 = visit.FilePath4;
                        }
                        else
                        {
                            visitDetailsFilePath4 = GetVisitDocumentPath(visit.FilePath4);
                        }
                    }
                }
                visit.FilePath4 = visitDetailsFilePath4;


                string selfieFilePath = string.Empty;
                if (visit != null && visit.SelfieFilePath != null)
                {
                    if (visit.SelfieFilePath != "")
                    {
                        if (visit.SelfieFilePath.Contains("VisitDocumentPath"))
                        {
                            visit.SelfieFilePath = visit.SelfieFilePath.Replace(Helpers.BaseAPIPathURL + "/", "");
                            selfieFilePath = visit.SelfieFilePath;
                        }
                        else
                        {
                            selfieFilePath = GetVisitDocumentPath(visit.SelfieFilePath);
                        }
                    }
                }
                visit.SelfieFilePath = selfieFilePath;

                #endregion
                rp_Visit = new RP_Visit(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                try
                {
                    visit.VisitId = rp_Visit.VisitInsertUpdate(visit, connectionString);
                    if (visit.VisitId == 0)
                    {
                        context.RollbackTransaction();
                        visit.Success = false;
                        visit.ReturnMessage = "Something went wrong. Please contact the administration.";
                        statusCode.Data = visit;
                        statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                        statusCode.Message = "Something went wrong. Please contact the administration.";
                        statusCode.Error.Code = "ACCNTMASTR406";
                        statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                        return statusCode;
                    }

                    if (visit.VisitDetail != null && visit.VisitDetail.Count > 0)
                    {
                        for (int row = 0; row < visit.VisitDetail.Count; row++)
                        {
                            try
                            {
                                visit.VisitDetail[row].VisitId = visit.VisitId;
                                visit.VisitDetail[row].VisitDetailsId = rp_Visit.VisitDetailsInsertUpdate(visit.VisitDetail[row], connectionString, context);
                                if (visit.VisitDetail[row].VisitDetailsId == 0)
                                {
                                    context.RollbackTransaction();
                                    visit.Success = false;
                                    visit.ReturnMessage = "Something went wrong. Please contact the administration.";
                                    statusCode.Data = visit;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Something went wrong. Please contact the administration.";
                                    statusCode.Error.Code = "ACCNTMASTR406";
                                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                                    return statusCode;
                                }
                            }
                            catch (Exception ex)
                            {
                                if (!(ex.Message.Contains("S :")))
                                {
                                    context.RollbackTransaction();
                                    visit.Success = false;
                                    visit.ReturnMessage = ex.Message.ToString();
                                    statusCode.Data = visit;
                                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                                    statusCode.Error = new Error();
                                    statusCode.Error.GetExceptionError(ex.Message);
                                    ExceptionLog.WriteErrorLog(ex);
                                    return statusCode;
                                }
                            }
                        }
                    }

                    context.CommitTransaction();

                    visit.Success = true;
                    visit.ReturnMessage = "Visit Added Succesfully.";
                    statusCode.Data = visit;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Visit Added Succesfully.";
                }
                catch (Exception ex)
                {
                    if (ex.Message.Contains("S :"))
                    {
                        visit.VisitId = Convert.ToInt64(0);
                        visit.Success = true;
                        visit.ReturnMessage = "Visit Added Succesfully.";
                        context.CommitTransaction();
                        statusCode.Data = visit;
                        statusCode.Code = (int)HttpStatusCode.OK;
                        statusCode.Message = "Visit Added Succesfully.";
                    }
                    else
                    {
                        context.RollbackTransaction();
                        visit.Success = false;
                        visit.ReturnMessage = ex.Message.ToString();
                        statusCode.Data = visit;
                        statusCode.Code = (int)HttpStatusCode.InternalServerError;
                        statusCode.Error = new Error();
                        statusCode.Error.GetExceptionError(ex.Message);
                        ExceptionLog.WriteErrorLog(ex);
                    }
                }
            }
            catch (Exception ex)
            {
                visit.Success = false;
                visit.ReturnMessage = ex.Message.ToString();
                statusCode.Data = visit;
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public StatusCode GetVisit(VisitGetList visit)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Visit.GetVisit(visit, connectionString);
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

        public StatusCode GetVisitReport_ListAll(VisitGetList visit)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Visit.GetVisitReport_ListAll(visit, connectionString);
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

        public StatusCode GetVisitReportDetails(VisittListDetailsGet visit)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Visit.GetVisitReportDetails(visit, connectionString);
                if (result != null && result.Count > 0)
                {
                    for (int row = 0; row < result.Count; row++)
                    {
                        visit.VisitId = result[0].VisitId;
                        result[row].listInquiryFilter = rp_Visit.GetVisitReportInquiryDetails(visit, connectionString);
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

        public StatusCode VisitAdd(Visit visit)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (visit.VisitId > 0)
                {
                    msgg = "Updated";
                }
                rp_Visit = new RP_Visit(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                visit.VisitId = rp_Visit.VisitAdd(visit, connectionString);
                if (visit.VisitId == 0)
                {
                    context.RollbackTransaction();
                    visit.Success = false;
                    visit.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = visit;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "VISIT406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                visit.Success = true;
                visit.ReturnMessage = "Visit " + msgg + " Succesfully.";
                statusCode.Data = visit;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Visit " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    visit.VisitId = Convert.ToInt64(0);
                    visit.Success = true;
                    visit.ReturnMessage = "Visit " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = visit;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Visit " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    visit.Success = false;
                    visit.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = visit;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode GetCategoryMasterList(CategoryMasterGet categoryMaster)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Visit.GetCategoryMasterList(categoryMaster, connectionString);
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
        public StatusCode GetVisitFromPlace(FixedPayload visitFromPlace)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Visit.GetVisitFromPlace(visitFromPlace, connectionString);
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
        public StatusCode GetVisitAccountMaster(VisitAccountMasterGet visitAccountMaster)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Visit.GetVisitAccountMaster(visitAccountMaster, connectionString);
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
        public StatusCode VisitDetailsDelete(VisitDetailsDelete visitDetails)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Visit = new RP_Visit(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                visitDetails.VisitDetailsId = rp_Visit.VisitDetailsDelete(visitDetails, connectionString);
                if (visitDetails.VisitDetailsId == 0)
                {
                    visitDetails.Success = false;
                    visitDetails.ReturnMessage = "Something went wrong. Please contact the administration.";
                    visitDetails.VisitDetailsId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "VISITDETAILS406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                visitDetails.Success = true;
                visitDetails.ReturnMessage = "Visit Details Deleted Succesfully.";
                statusCode.Data = visitDetails;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Order Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    visitDetails.Success = true;
                    visitDetails.ReturnMessage = "Visit Details Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = visitDetails;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Visit Details Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    visitDetails.Success = false;
                    visitDetails.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = visitDetails;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }

        public StatusCode VisitDelete(VisitDelete visitDetails)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Visit = new RP_Visit(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                visitDetails.VisitId = rp_Visit.VisitDelete(visitDetails, connectionString);
                if (visitDetails.VisitId == 0)
                {
                    visitDetails.Success = false;
                    visitDetails.ReturnMessage = "Something went wrong. Please contact the administration.";
                    visitDetails.VisitId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "VISITDETAILS406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                visitDetails.Success = true;
                visitDetails.ReturnMessage = "Visit Deleted Succesfully.";
                statusCode.Data = visitDetails;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Visit Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    visitDetails.Success = true;
                    visitDetails.ReturnMessage = "Visit Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = visitDetails;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Visit Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    visitDetails.Success = false;
                    visitDetails.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = visitDetails;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }

        public StatusCode ListofInquiryGet(ListInquiryFilter ListInquiryFilter)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Visit.ListofInquiryGet(ListInquiryFilter, connectionString);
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

        private string GetVisitDocumentPath(string visitDocumentBaseString)
        {
            string visitDocumentPath = "";

            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            visitDocumentPath = Helpers.VisitDocumentPath + myfilename + ".jpeg";
            string filepath = Path.Combine(Helpers.VisitDocumentPath + myfilename + ".jpeg");
            visitDocumentPath = visitDocumentPath.Replace(@"wwwroot/", "");
            if (visitDocumentBaseString == "" || visitDocumentBaseString.ToLower() == "string")
            {
                visitDocumentPath = "";
            }
            else
            {
                visitDocumentBaseString = visitDocumentBaseString.Substring(visitDocumentBaseString.IndexOf(',') + 1);
                var bytess = Convert.FromBase64String(visitDocumentBaseString);
                using (var imageFile = new FileStream(filepath, FileMode.OpenOrCreate))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            var pathToRemove = Helpers.UserPhotosPath;
            if (filepath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                visitDocumentPath = visitDocumentPath.Replace(pathToRemove, "");
            }
            pathToRemove = Helpers.BaseAPIPathURL;
            if (filepath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                visitDocumentPath = visitDocumentPath.Replace(pathToRemove, "");
            }
            return visitDocumentPath;
        }

        #endregion
    }
}
