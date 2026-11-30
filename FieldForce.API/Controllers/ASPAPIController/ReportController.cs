using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Report;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class ReportController : BaseController
    {
        #region Private Member
        BLLReport bllReport;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public ReportController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllReport = new BLLReport();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Methods
        [HttpPost]
        [Route("api/Report/GetReportList")]
        public List<ReportList> GetReportList([FromBody] ReportList reportList)
        {
            if (reportList == null)
            {
                reportList = new ReportList();
            }
            List<ReportList> myReportList = new List<ReportList>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[2];

            array[0] = "spUserReportList";
            array[1] = "@pUserId~" + reportList.UserId;


            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        ReportList oReportList = new ReportList();
                        oReportList.ReportSetupId = Convert.ToInt64(dtData.Rows[i]["ReportSetupId"].ToString());
                        oReportList.ReportType = dtData.Rows[i]["ReportType"].ToString();
                        oReportList.ReportName = dtData.Rows[i]["ReportName"].ToString();
                        oReportList.APIName = dtData.Rows[i]["APIName"].ToString();
                        oReportList.StoreProcedureName = dtData.Rows[i]["StoreProcedureName"].ToString();
                        oReportList.ReportGroupBy = dtData.Rows[i]["ReportGroupBy"].ToString();
                        oReportList.CrystalReportPath = dtData.Rows[i]["CrystalReportPath"].ToString();
                        oReportList.Filter = dtData.Rows[i]["Filter"].ToString();
                        if (dtData.Columns.Contains("WebURL") && dtData.Rows[i]["WebURL"] != null && dtData.Rows[i]["WebURL"].ToString().Trim() != "")
                        {
                            oReportList.WebURL = dtData.Rows[i]["WebURL"].ToString();
                        }
                        else
                        {
                            oReportList.WebURL = "";
                        }                        
                        if (dtData.Columns.Contains("ProductFilter") && dtData.Rows[i]["ProductFilter"] != null && dtData.Rows[i]["ProductFilter"].ToString().Trim() != "")
                        {
                            oReportList.ProductFilter = Convert.ToBoolean(dtData.Rows[i]["ProductFilter"].ToString());
                        }
                        else
                        {
                            oReportList.ProductFilter = false;
                        }
                        if (dtData.Columns.Contains("IsAppReport") && dtData.Rows[i]["IsAppReport"] != null && dtData.Rows[i]["IsAppReport"].ToString().Trim() != "")
                        {
                            oReportList.IsAppReport = Convert.ToBoolean(dtData.Rows[i]["IsAppReport"].ToString());
                        }
                        else
                        {
                            oReportList.IsAppReport = false;
                        }
                        myReportList.Add(oReportList);
                    }
                }

            }
            return myReportList;
        }

        [HttpPost]
        [Route("api/Report/GetDashboardList")]
        public List<ReportList> GetDashboardList([FromBody] ReportList reportList)
        {
            if (reportList == null)
            {
                reportList = new ReportList();
            }
            List<ReportList> myDashboardList = new List<ReportList>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[2];

            array[0] = "spUserDashboardList";
            array[1] = "@pUserId~" + reportList.UserId;


            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        ReportList oDashboardList = new ReportList();
                        oDashboardList.ReportSetupId = Convert.ToInt64(dtData.Rows[i]["ReportSetupId"].ToString());
                        oDashboardList.ReportType = dtData.Rows[i]["ReportType"].ToString();
                        oDashboardList.ReportName = dtData.Rows[i]["ReportName"].ToString();
                        oDashboardList.TitleLine1 = dtData.Rows[i]["TitleLine1"].ToString();
                        oDashboardList.TitleLine2 = dtData.Rows[i]["TitleLine2"].ToString();
                        oDashboardList.TitleLine3 = dtData.Rows[i]["TitleLine3"].ToString();
                        oDashboardList.TitleLine4 = dtData.Rows[i]["TitleLine4"].ToString();
                        oDashboardList.APIName = dtData.Rows[i]["APIName"].ToString();
                        oDashboardList.StoreProcedureName = dtData.Rows[i]["StoreProcedureName"].ToString();
                        oDashboardList.ReportGroupBy = dtData.Rows[i]["ReportGroupBy"].ToString();
                        oDashboardList.Filter = dtData.Rows[i]["Filter"].ToString();
                        if (dtData.Columns.Contains("Value1"))
                        {
                            oDashboardList.Value1 = dtData.Rows[i]["Value1"].ToString();
                        }

                        if (dtData.Columns.Contains("Value2"))
                        {
                            oDashboardList.Value2 = dtData.Rows[i]["Value2"].ToString();
                        }

                        if (dtData.Columns.Contains("Value3"))
                        {
                            oDashboardList.Value3 = dtData.Rows[i]["Value3"].ToString();
                        }

                        if (dtData.Columns.Contains("Value4"))
                        {
                            oDashboardList.Value4 = dtData.Rows[i]["Value4"].ToString();
                        }

                        if (dtData.Columns.Contains("Color1"))
                        {
                            oDashboardList.Color1 = dtData.Rows[i]["Color1"].ToString();
                        }
                        if (dtData.Columns.Contains("Color2"))
                        {
                            oDashboardList.Color2 = dtData.Rows[i]["Color2"].ToString();
                        }
                        if (dtData.Columns.Contains("Color3"))
                        {
                            oDashboardList.Color3 = dtData.Rows[i]["Color3"].ToString();
                        }
                        if (dtData.Columns.Contains("Color4"))
                        {
                            oDashboardList.Color4 = dtData.Rows[i]["Color4"].ToString();
                        }
                        if (dtData.Columns.Contains("ViewType") && (!string.IsNullOrEmpty(dtData.Rows[i]["ViewType"].ToString())))
                        {
                            oDashboardList.ViewType = Convert.ToInt16(dtData.Rows[i]["ViewType"].ToString());
                        }
                        if (dtData.Columns.Contains("RedirectFormId") && (!string.IsNullOrEmpty(dtData.Rows[i]["RedirectFormId"].ToString())))
                        {
                            oDashboardList.RedirectFormId = Convert.ToInt64(dtData.Rows[i]["RedirectFormId"].ToString());
                        }
                        if (dtData.Columns.Contains("WebURL") && dtData.Rows[i]["WebURL"] != null && dtData.Rows[i]["WebURL"].ToString().Trim() != "")
                        {
                            oDashboardList.WebURL = dtData.Rows[i]["WebURL"].ToString();
                        }
                        else
                        {
                            oDashboardList.WebURL = "";
                        }
                        myDashboardList.Add(oDashboardList);
                    }
                }

            }
            return myDashboardList;
        }

        [HttpPost]
        [Route("api/Report/GetReportData")]
        public List<ReportData> GetReportData([FromBody] ReportData reportData)
        {
            if (reportData == null)
            {
                reportData = new ReportData();
            }
            List<ReportData> myReportData = new List<ReportData>();
            try
            {
                reportData.FromDate = reportData.FromDate.ToDateConvertYYYYMMDD();
                reportData.ToDate = reportData.ToDate.ToDateConvertYYYYMMDD();
            }
            catch
            { }
            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[8];

            array[0] = reportData.StoreProcedureName;
            array[1] = "@pUserId~" + reportData.UserId;
            array[2] = "@pFromDate~" + reportData.FromDate.ToDateYYYYMMDD(); //.Date.ToShortDateString();
            array[3] = "@pToDate~" + reportData.ToDate.ToDateYYYYMMDD(); //.Date.ToShortDateString();
            array[4] = "@pReportGroupBy~" + reportData.ReportGroupBy;
            array[5] = "@pParameterString~" + reportData.ParameterString;            
            array[6] = "@pFilter~" + reportData.Filter;
            array[7] = "@pFilterParameterString~" + reportData.FilterParameterString;

            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        ReportData oReportData = new ReportData();
                        oReportData.TableName = dtData.Rows[i]["TableName"].ToString();
                        oReportData.ReferenceId = Convert.ToInt64(dtData.Rows[i]["ReferenceId"].ToString());
                        oReportData.Column1 = dtData.Rows[i]["Column1"].ToString();
                        oReportData.Column2 = dtData.Rows[i]["Column2"].ToString();
                        oReportData.Value1 = dtData.Rows[i]["Value1"].ToString();
                        oReportData.Value2 = dtData.Rows[i]["Value2"].ToString();
                        oReportData.ReportGroupBy = dtData.Rows[i]["ReportGroupBy"].ToString();
                        oReportData.BackReportGroupBy = dtData.Rows[i]["BackReportGroupBy"].ToString();
                        oReportData.ParameterString = dtData.Rows[i]["ParameterString"].ToString();
                        oReportData.BackParameterString = dtData.Rows[i]["BackParameterString"].ToString();
                        oReportData.DrillDownFlag = Convert.ToBoolean(dtData.Rows[i]["DrillDownFlag"]);

                        if (dtData.Columns.Contains("RedirectFormId") && (!string.IsNullOrEmpty(dtData.Rows[i]["RedirectFormId"].ToString())))
                        {
                            oReportData.RedirectFormId = Convert.ToInt64(dtData.Rows[i]["RedirectFormId"].ToString());
                        }
                        if (dtData.Columns.Contains("RedirectDocumentId") && (!string.IsNullOrEmpty(dtData.Rows[i]["RedirectDocumentId"].ToString())))
                        {
                            oReportData.RedirectDocumentId = Convert.ToInt64(dtData.Rows[i]["RedirectDocumentId"].ToString());
                        }
                        if (dtData.Columns.Contains("ViewType") && (!string.IsNullOrEmpty(dtData.Rows[i]["ViewType"].ToString())))
                        {
                            oReportData.ViewType = Convert.ToInt16(dtData.Rows[i]["ViewType"].ToString());
                        }
                        if (dtData.Columns.Contains("ReportName"))
                        {
                            oReportData.ReportName = dtData.Rows[i]["ReportName"].ToString();
                        }
                        else
                        {
                            oReportData.ReportName = "";
                        }

                        if (dtData.Columns.Contains("Color1"))
                        {
                            oReportData.Color1 = dtData.Rows[i]["Color1"].ToString();
                        }
                        else
                        {
                            oReportData.Color1 = "";
                        }

                        if (dtData.Columns.Contains("Color2"))
                        {
                            oReportData.Color2 = dtData.Rows[i]["Color2"].ToString();
                        }
                        else
                        {
                            oReportData.Color2 = "";
                        }

                        oReportData.ReportViewFlag = Convert.ToBoolean(dtData.Rows[i]["ReportViewFlag"]);
                        oReportData.Filter = dtData.Rows[i]["Filter"].ToString();
                        oReportData.PopUpScreenFlag = Convert.ToInt64(dtData.Rows[i]["PopUpScreenFlag"].ToString());

                        if (dtData.Columns.Contains("Column3"))
                        {
                            oReportData.Column3 = dtData.Rows[i]["Column3"].ToString();
                        }
                        else
                        {
                            oReportData.Column3 = "";
                        }

                        if (dtData.Columns.Contains("Value3"))
                        {
                            oReportData.Value3 = dtData.Rows[i]["Value3"].ToString();
                        }
                        else
                        {
                            oReportData.Value3 = "";
                        }                        
                        myReportData.Add(oReportData);
                    }
                }

            }
            return myReportData;
        }


        [HttpPost]
        [Route("api/Report/GetDropDownValue")]
        public List<ReportDropDownValue> GetDropDownValue([FromBody] ReportDropDownValue reportDropDownValue)
        {
            if (reportDropDownValue == null)
            {
                reportDropDownValue = new ReportDropDownValue();
            }
            List<ReportDropDownValue> myDropDownValue = new List<ReportDropDownValue>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[3];

            array[0] = "spReportDropDownValue";
            array[1] = "@pReportSetupId~" + reportDropDownValue.ReportSetupId;
            array[2] = "@pDropDownFieldName~" + reportDropDownValue.DropDownFieldName;


            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        ReportDropDownValue oDropDownValue = new ReportDropDownValue();
                        oDropDownValue.ReportSetupId = Convert.ToInt64(dtData.Rows[i]["ReportSetupId"].ToString());
                        oDropDownValue.DropDownFieldName = dtData.Rows[i]["DropDownFieldName"].ToString();
                        oDropDownValue.DropDownFieldValue = dtData.Rows[i]["DropDownFieldValue"].ToString();
                        myDropDownValue.Add(oDropDownValue);
                    }
                }

            }
            return myDropDownValue;
        }

        [HttpPost]
        [Route("api/Report/GetReport")]
        public ReportResponse GetReportRequest([FromBody] ReportAPIRequest reRequest)
        {
            #region Api Login Details Add  
            ReportResponse objResponse = new ReportResponse();
            try
            {
                string json = JsonConvert.SerializeObject(reRequest);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Report/GetReport");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                if (reRequest != null)
                {
                    var result = bllReport.GetReportRequest(reRequest);
                    if(result != null && result.Result != null && result.Result.Data != null)
                    {
                        StatusCode st = result.Result as StatusCode;
                        objResponse.FileName = st.Data as string;
                        objResponse.status_cd = st.Code;
                        objResponse.status_msg = st.Message;
                    }
                    else
                    {
                        StatusCode st = result.Result as StatusCode;
                        objResponse.FileName = st.Data as string;
                        objResponse.status_cd = st.Code;
                        objResponse.status_msg = st.Message;
                    }
                }

            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                objResponse.FileName = "";
                objResponse.status_cd = 0;
                objResponse.status_msg = ex.Message;
            }
            return objResponse;
        }

        [HttpGet]
        [Route("api/Report/GetReportParameters/{reportSetupId}/{userId?}")]
        public IActionResult GetReportParameters(long reportSetupId, long userId = 0, [FromQuery] string? reportName = null)
        {
            var list = new List<Dictionary<string, object?>>();
            try
            {
                string targetReportName = (reportName ?? "").Trim();
                if (string.IsNullOrEmpty(targetReportName) && reportSetupId > 0)
                {
                    var reportsRes = bllReport.GetReport("%");
                    if (reportsRes?.Data is List<FieldForceWeb.Model.Report.ReportMaster> rList)
                    {
                        var matched = rList.FirstOrDefault(r => Convert.ToInt64(r.ReportId) == reportSetupId);
                        if (matched != null)
                        {
                            targetReportName = matched.ReportName ?? "";
                        }
                    }
                }

                if (string.IsNullOrEmpty(targetReportName))
                {
                    return Ok(list);
                }

                var detailsRes = bllReport.GetReportDetails(targetReportName);
                var details = detailsRes?.Data as List<FieldForceWeb.Model.Report.ReportDetails>;
                if (details != null)
                {
                    foreach (var item in details)
                    {
                        var dict = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase)
                        {
                            ["reportParameterDetailsId"] = item.ReportParameterDetailsId,
                            ["reportId"] = item.ReportId,
                            ["spName"] = item.SPName,
                            ["controlName"] = item.ControlName,
                            ["criteria"] = item.Criteria,
                            ["databasefieldName"] = item.DatabasefieldName,
                            ["lableName"] = item.LableName,
                            ["compareCriteria"] = item.CompareCriteria,
                            ["parameterOrder"] = item.ParameterOrder,
                            ["parameterType"] = item.ParameterType?.Trim(),
                            ["parameterString"] = item.parameterString,
                            ["isAppReport"] = item.IsAppReport
                        };

                        if (!string.IsNullOrWhiteSpace(item.SPName))
                        {
                            var opts = new List<Dictionary<string, object?>>();
                            try
                            {
                                var optRes = bllReport.GetReportDataTable(item.SPName.Trim(), item.parameterString ?? "", userId);
                                if (optRes?.Data is DataTable dtOpt && dtOpt.Rows.Count > 0)
                                {
                                    bool hasValueCol = dtOpt.Columns.Contains("Value");
                                    bool hasDisplayCol = dtOpt.Columns.Contains("DisplayName");
                                    foreach (DataRow orow in dtOpt.Rows)
                                    {
                                        string val = hasValueCol
                                            ? (orow["Value"]?.ToString() ?? "")
                                            : (orow[0]?.ToString() ?? "");
                                        string lbl = hasDisplayCol
                                            ? (orow["DisplayName"]?.ToString() ?? val)
                                            : (dtOpt.Columns.Count >= 2 ? (orow[1]?.ToString() ?? val) : val);
                                        if (val == "0" && lbl.Equals("Please Select", StringComparison.OrdinalIgnoreCase))
                                        {
                                            continue;
                                        }
                                        opts.Add(new Dictionary<string, object?> { ["value"] = val, ["label"] = lbl });
                                    }
                                }
                            }
                            catch { }
                            dict["options"] = opts;
                        }

                        list.Add(dict);
                    }
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(list);
        }

        [HttpGet]
        [Route("api/Report/GetWebReports/{userId?}")]
        public IActionResult GetWebReports(long userId = 0)
        {
            var list = new List<Dictionary<string, object?>>();
            try
            {
                var status = bllReport.GetReport("%");
                if (status?.Data is List<FieldForceWeb.Model.Report.ReportMaster> reports && reports.Count > 0)
                {
                    foreach (var r in reports)
                    {
                        list.Add(new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase)
                        {
                            ["reportSetupId"] = Convert.ToInt64(r.ReportId),
                            ["reportId"] = Convert.ToInt64(r.ReportId),
                            ["reportName"] = r.ReportName ?? "",
                            ["reportType"] = "Web",
                            ["storeProcedureName"] = r.ReportSPName ?? "",
                            ["reportSPName"] = r.ReportSPName ?? "",
                            ["drillDownSPName"] = r.DrillDownSPName ?? "",
                            ["crystalReportPath"] = r.CrystalReportPath ?? "",
                            ["isPrint"] = r.IsPrint,
                            ["isAppReport"] = r.IsAppReport,
                            ["reportGroupBy"] = "",
                            ["parameterString"] = ""
                        });
                    }
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(list);
        }

        [HttpPost]
        [Route("api/Report/ExecuteWebReport")]
        public IActionResult ExecuteWebReport([FromBody] ReportData reportData)
        {
            var rows = new List<Dictionary<string, object?>>();
            if (reportData == null || string.IsNullOrWhiteSpace(reportData.StoreProcedureName))
            {
                return Ok(rows);
            }
            try
            {
                try
                {
                    reportData.FromDate = reportData.FromDate.ToDateConvertYYYYMMDD();
                    reportData.ToDate = reportData.ToDate.ToDateConvertYYYYMMDD();
                }
                catch { }

                string fromYmd = reportData.FromDate.ToDateYYYYMMDD();
                string toYmd = reportData.ToDate.ToDateYYYYMMDD();
                string spName = reportData.StoreProcedureName.Trim();

                // Inspect SP parameters from SQL Server so both spDynamic*Report and mobile report SP signatures work seamlessly
                var paramValues = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
                {
                    ["@pUserId"] = reportData.UserId.ToString(),
                    ["@pUserMasterId"] = reportData.UserId.ToString(),
                    ["@pUserMasterID"] = reportData.UserId.ToString(),
                    ["@pFromDate"] = fromYmd,
                    ["@pStartDate"] = fromYmd,
                    ["@pToDate"] = toYmd,
                    ["@pEndDate"] = toYmd,
                    ["@pReportGroupBy"] = reportData.ReportGroupBy ?? "",
                    ["@pParameterString"] = reportData.ParameterString ?? "",
                    ["@pFilter"] = reportData.Filter ?? "",
                    ["@pFilterParameterString"] = reportData.FilterParameterString ?? "",
                    ["@pReportType"] = reportData.ReportName ?? "",
                };

                DataAccess da = new DataAccess();
                DataTable dtParams = da.getListAllData(new[]
                {
                    "sp_sproc_columns",
                    "@procedure_name~" + spName
                });

                var args = new List<string> { spName };
                if (dtParams != null && dtParams.Rows.Count > 0)
                {
                    foreach (DataRow pr in dtParams.Rows)
                    {
                        var colType = Convert.ToInt32(pr["COLUMN_TYPE"]);
                        if (colType != 1 && colType != 2) continue; // input / input-output params only
                        string pName = pr["COLUMN_NAME"]?.ToString() ?? "";
                        if (!string.IsNullOrEmpty(pName) && paramValues.TryGetValue(pName, out var pVal))
                        {
                            args.Add($"{pName}~{pVal}");
                        }
                    }
                }
                else
                {
                    args.Add($"@pParameterString~{reportData.ParameterString ?? ""}");
                    args.Add($"@pUserId~{reportData.UserId}");
                }

                DataTable dt = da.getListAllData(args.ToArray());
                if (dt != null)
                {
                    foreach (DataRow row in dt.Rows)
                    {
                        var dict = new Dictionary<string, object?>();
                        foreach (DataColumn col in dt.Columns)
                        {
                            dict[col.ColumnName] = row[col] == DBNull.Value ? "" : row[col];
                        }
                        rows.Add(dict);
                    }
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(rows);
        }
        #endregion
    }
}
