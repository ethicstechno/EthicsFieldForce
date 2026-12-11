using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Report;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Report;
using FieldForceWeb.Repository.Services.Report;
using Microsoft.AspNetCore.Http;
using System.IO;
using System.Net;
using System.Net.Http.Json;

namespace FieldForceWeb.BLL.Report
{
    public class BLLReport
    {
        #region Private Member
        IRP_Report rp_Report;
        private readonly string connectionString = Helpers.ConnectionString;
        #endregion

        #region Constructor
        public BLLReport()
        {
            rp_Report = new RP_Report();
            connectionString = Helpers.ConnectionString;
        }
        public BLLReport(SqlDbConnection context)
        {
            rp_Report = new RP_Report(context);
        }
        #endregion 

        #region Public Methods
        public StatusCode GetReport(string type = "")
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var stockDetails = rp_Report.GetReport(type, connectionString);
                if (stockDetails != null && stockDetails.Count > 0)
                {
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = stockDetails;
                }
                else
                {
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = new List<ReportMaster>();
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Data = new List<ReportMaster>();
                statusCode.Error.Code = ((int)HttpStatusCode.InternalServerError).ToString();
            }
            return statusCode;
        }

        public StatusCode GetReportDetails(string type = "")
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var stockDetails = rp_Report.GetReportDetails(type, connectionString);
                if (stockDetails != null && stockDetails.Count > 0)
                {
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = stockDetails;
                }
                else
                {
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = new List<ReportDetails>();
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Data = new List<ReportMaster>();
                statusCode.Error.Code = ((int)HttpStatusCode.InternalServerError).ToString();
            }
            return statusCode;
        }
        public StatusCode GetReportDataTable(string spname, string parameterString, decimal userMasterId)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var reportDetails = rp_Report.GetReportDataTable(spname, parameterString, userMasterId, connectionString);
                if (reportDetails != null && reportDetails.Rows.Count > 0)
                {
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = reportDetails;
                }
                else
                {
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = new List<ReportMaster>();
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Data = new List<ReportMaster>();
                statusCode.Error.Code = ((int)HttpStatusCode.InternalServerError).ToString();
            }
            return statusCode;
        }

        public StatusCode GetReportUpdate(string type = "")
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var stockDetails = rp_Report.GetReportUpdate(type, connectionString);
                if (stockDetails != null && stockDetails.Count > 0)
                {
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = stockDetails;
                }
                else
                {
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = new List<ReportMaster>();
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Data = new List<ReportMaster>();
                statusCode.Error.Code = ((int)HttpStatusCode.InternalServerError).ToString();
            }
            return statusCode;
        }

        public StatusCode GetReportUpdateParameterDetails(string type = "")
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var stockDetails = rp_Report.GetReportUpdateParameterDetails(type, connectionString);
                if (stockDetails != null && stockDetails.Count > 0)
                {
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = stockDetails;
                }
                else
                {
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = new List<ReportDetails>();
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Data = new List<ReportMaster>();
                statusCode.Error.Code = ((int)HttpStatusCode.InternalServerError).ToString();
            }
            return statusCode;
        }
        public StatusCode ReportEdit(string spname, string tableName, string id, string criteria, decimal userMasterID)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Report.ReportEdit(spname, tableName, id, criteria, userMasterID, connectionString);
                if (result > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.BadRequest;
                    statusCode.Message = MessageResources.RecordNotSave;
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
        public StatusCode ReportUpdateView(string spname, string tableName, string id, decimal userMasterID)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var reportDetails = rp_Report.ReportUpdateView(spname, tableName, id, userMasterID, connectionString);
                if (reportDetails != null && reportDetails.Rows.Count > 0)
                {
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = reportDetails;
                }
                else
                {
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = new List<ReportMaster>();
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Data = new List<ReportMaster>();
                statusCode.Error.Code = ((int)HttpStatusCode.InternalServerError).ToString();
            }
            return statusCode;
        }
        public async Task<StatusCode> GetReportRequest(Model.ASPAPIController.ReportAPIRequest reportRequest)
        {
            var httpClient = new HttpClient();
            StatusCode statusCode = new StatusCode();
            var url = Helpers.CrystalReportURL;
            try
            {
                try
                {
                    reportRequest.FromDate = reportRequest.FromDate.ToDateConvertYYYYMMDD();
                    reportRequest.ToDate = reportRequest.ToDate.ToDateConvertYYYYMMDD();
                }
                catch
                { }
                FieldForceWeb.Model.ASPAPIController.ReportRequest objReportRequest = new FieldForceWeb.Model.ASPAPIController.ReportRequest();
                objReportRequest.UserId = reportRequest.UserId;
                objReportRequest.FromDate = reportRequest.FromDate.ToDateConvertYYYYMMDD();
                objReportRequest.ToDate = reportRequest.ToDate.ToDateConvertYYYYMMDD();
                objReportRequest.ReportGroupBy = reportRequest.ReportGroupBy;
                objReportRequest.ParameterString = reportRequest.ParameterString;
                objReportRequest.Filter = reportRequest.Filter;
                objReportRequest.ExportReportFilePath = Helpers.CrystralFilePath + Helpers.CrystalExportReportPath;
                objReportRequest.FormId = reportRequest.FormId;
                objReportRequest.ReportType = reportRequest.ReportType;
                objReportRequest.ServerName = Helpers.ReportODBCName;
                objReportRequest.DatabaseName = Helpers.DatabaseName;
                objReportRequest.UserName = Helpers.UserId;
                objReportRequest.Password = Helpers.Password;
                objReportRequest.ReportSetupId = reportRequest.ReportSetupId;
                objReportRequest.DocumentId = reportRequest.DocumentId;

                var path = "";
                if ((reportRequest?.ReportType ?? string.Empty).ToLower().Trim() == "r")
                {
                    if (reportRequest != null && !string.IsNullOrEmpty(reportRequest.ReportName))
                    {
                        objReportRequest.ReportName = reportRequest.ReportName;
                    }
                    else if (reportRequest != null && reportRequest.ReportSetupId > 0)
                    {
                        var result = rp_Report.CrystralReportNameGet(reportRequest.ReportSetupId, connectionString);
                        if (result != null && result.Count > 0)
                        {
                            objReportRequest.ReportName = result.Select(x => x.CrystralReportName).FirstOrDefault().ToString();
                        }
                        else
                        {
                            statusCode.Code = (int)HttpStatusCode.NotFound;
                            statusCode.Error = new Error();
                            statusCode.Data = "";
                            statusCode.Message = "Report File not Found";
                            statusCode.Error.Code = ((int)HttpStatusCode.NotFound).ToString();
                            return statusCode;
                        }
                    }
                    if (!string.IsNullOrEmpty(objReportRequest.ReportName) && !(objReportRequest.ReportName.EndsWith(".rpt")))
                    {
                        objReportRequest.ReportName = objReportRequest.ReportName + ".rpt";
                    }

                    path = Helpers.CrystralFilePath + Helpers.DynamicReportPath + "//" + objReportRequest.ReportName;
                    objReportRequest.ImportReportFilePath = path;

                    if (!(System.IO.File.Exists(path)))
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Data = "";
                        statusCode.Message = "Report File not Found";
                        statusCode.Error.Code = ((int)HttpStatusCode.NotFound).ToString();
                        return statusCode;
                    }
                }
                else
                {
                    if (reportRequest.ReportType.ToLower().Trim() == "m" && (reportRequest.FormId != 0 && reportRequest.FormId > 0))
                    {
                        DirectoryInfo d = new DirectoryInfo(Helpers.CrystalReportPath);
                        FileInfo[] Files = d.GetFiles("*.rpt");
                        foreach (var item in Files)
                        {
                            if (item.Name.StartsWith((reportRequest.FormId.ToString() + "_")))
                            {
                                objReportRequest.ImportReportFilePath = item.FullName;
                                objReportRequest.ReportName = item.Name;
                                break;
                            }
                            //else
                            //{
                            //    statusCode.Code = (int)HttpStatusCode.NotFound;
                            //    statusCode.Error = new Error();
                            //    statusCode.Data = "";
                            //    statusCode.Message = "Report File not Found";
                            //    statusCode.Error.Code = ((int)HttpStatusCode.NotFound).ToString();
                            //    return statusCode;
                            //}
                        }
                    }
                    else
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Data = "";
                        statusCode.Message = "Report File not Found";
                        statusCode.Error.Code = ((int)HttpStatusCode.NotFound).ToString();
                        return statusCode;
                    }
                }

                if (objReportRequest.ReportName != null && objReportRequest.ReportName != "")
                {
                    if (!string.IsNullOrEmpty(objReportRequest.ReportName) && !(objReportRequest.ReportName.EndsWith(".rpt")))
                    {
                        objReportRequest.ReportName = objReportRequest.ReportName + ".rpt";
                    }

                    var response = await httpClient.PostAsJsonAsync(url, objReportRequest);

                    if (response.IsSuccessStatusCode)
                    {
                        statusCode = await response.Content.ReadAsAsync<StatusCode>();
                        if (statusCode != null && statusCode.Code == 200)
                        {
                            string rptFilePath = statusCode.Data as string;
                            if (!(string.IsNullOrEmpty(rptFilePath)))
                            {
                                rptFilePath = Helpers.CrystalExportReportPath + "/" + rptFilePath;
                                rptFilePath = rptFilePath.Replace("wwwroot/", "");
                                rptFilePath = rptFilePath.Replace("//", "/");
                                statusCode.Data = rptFilePath;
                            }
                        }
                        else
                        {
                            if (statusCode == null)
                            {
                                return new StatusCode
                                {
                                    Code = (int)HttpStatusCode.NotFound,
                                    Error = new Error(),
                                    Message = "Report file not convert to PDF",
                                    Data = ""
                                };
                            }
                        }
                        return statusCode;
                    }
                    else
                    {
                        return new StatusCode
                        {
                            Code = (int)HttpStatusCode.NotFound,
                            Error = new Error(),
                            Message = "Report file not found",
                            Data = ""
                        };
                    }
                }
                else
                {
                    return new StatusCode
                    {
                        Code = (int)HttpStatusCode.NotFound,
                        Error = new Error(),
                        Message = "Report file not found",
                        Data = ""
                    };
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.NotFound;
                statusCode.Error = new Error();
                statusCode.Data = "";
                statusCode.Message = e.Message;
                statusCode.Error.Code = ((int)HttpStatusCode.NotFound).ToString();
            }
            return statusCode;
        }

        #endregion
    }
}