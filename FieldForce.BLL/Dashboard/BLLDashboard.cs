using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Dashboard;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Dashboard;
using FieldForceWeb.Repository.ServiceContracts.ProjectMaster;
using FieldForceWeb.Repository.Services.Dashboard;
using FieldForceWeb.Repository.Services.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Data;
using System.Linq;
using Newtonsoft.Json;
using System.Net;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using System.Reflection.Emit;
using Microsoft.AspNetCore.Http;
using NLog.Filters;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.ASPAPIController;
using Newtonsoft.Json.Linq;

namespace FieldForceWeb.BLL.Dashboard
{
    public class BLLDashboard
    {
        #region Private Member
        IRP_Dashboard oRP_Dashboard;
        private readonly string connectionString = Helpers.ConnectionString;
        #endregion

        #region Constructor
        public BLLDashboard()
        {
            oRP_Dashboard = new RP_Dashboard();
        }
        #endregion

        #region Public Methods

        public StatusCode GetAdminDashboard(DashboardList model)
        {
            StatusCode statusCode = new StatusCode();
            DataSet dsReturnResult = new DataSet();
            try
            {
                var result = oRP_Dashboard.GetAdminDashboard(model, connectionString);
                if (result != null)
                {
                    DataTable dtSumDtlRecord = result;

                    if (dtSumDtlRecord != null && dtSumDtlRecord.Rows.Count > 0)
                    {
                        //decimal idDetails = 0;
                        string formIds = "";
                        int srow = 0;
                        decimal dashboardSettingId = 0;
                        bool drillDown = false;
                        bool isURL = false;
                        bool isWidget = false;                       
                        Int16 chartTyp = 0;
                        string titleName = "";
                        string drillDownSPName = "";
                        string urls = "";
                        string urlIconPath = "";
                        string label1 = "";
                        string value1 = "";
                        string label2 = "";
                        string value2 = "";
                        string label3 = "";
                        string value3 = "";
                        string filterdashboard = "";
                        string filterParameterString = "";
                        Int16 singleChartLine = 0;
                        string headertitleName = "";

                        if (!dtSumDtlRecord.Columns.Contains("UserId"))
                        {
                            System.Data.DataColumn newColumn = new System.Data.DataColumn("UserId", typeof(System.String));
                            newColumn.DefaultValue = model.UserId;
                            dtSumDtlRecord.Columns.Add(newColumn);
                        }
                        if (!dtSumDtlRecord.Columns.Contains("FilterParameterString"))
                        {
                            System.Data.DataColumn newColumn = new System.Data.DataColumn("FilterParameterString", typeof(System.String));
                            newColumn.DefaultValue = model.FilterParameterString;
                            dtSumDtlRecord.Columns.Add(newColumn);
                        }

                        foreach (DataRow dr in dtSumDtlRecord.Rows)
                        {
                            string spName = "";
                            string mspName = "";
                            //idDetails = 0;
                            formIds = "";
                            drillDown = false;
                            isURL = false;
                            isWidget = false;                           
                            chartTyp = 0;
                            titleName = "";
                            drillDownSPName = "";
                            urls = "";
                            urlIconPath = "";
                            label1 = "";
                            value1 = "";
                            label2 = "";
                            value2 = "";
                            label3 = "";
                            value3 = "";
                            filterdashboard = "";
                            filterParameterString = "";
                            singleChartLine = 0;
                            string userID = model.UserId.ToString();
                            headertitleName = "";

                            if (dr["SPName"] != null && !string.IsNullOrWhiteSpace(dr["SPName"].ToString()))
                            {
                                spName = dr["SPName"].ToString();
                                mspName = spName;
                            }
                            if (dtSumDtlRecord.Columns.Contains("DashboardSettingId") && dr["DashboardSettingId"] != null && !string.IsNullOrWhiteSpace(dr["DashboardSettingId"].ToString()))
                            {
                                dashboardSettingId = Convert.ToDecimal(dr["DashboardSettingId"].ToString());
                            }
                            if (dtSumDtlRecord.Columns.Contains("FormIds") && dr["FormIds"] != null && !string.IsNullOrWhiteSpace(dr["FormIds"].ToString()))
                            {
                                formIds = dr["FormIds"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("TitleName") && dr["TitleName"] != null && !string.IsNullOrWhiteSpace(dr["TitleName"].ToString()))
                            {
                                titleName = dr["TitleName"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("DrillDown") && dr["DrillDown"] != null && !string.IsNullOrWhiteSpace(dr["DrillDown"].ToString()))
                            {
                                drillDown = Convert.ToBoolean(dr["DrillDown"].ToString());
                            }
                            if (dtSumDtlRecord.Columns.Contains("DrillDownSPName") && dr["DrillDownSPName"] != null && !string.IsNullOrWhiteSpace(dr["DrillDownSPName"].ToString()))
                            {
                                drillDownSPName = dr["DrillDownSPName"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("IsURL") && dr["IsURL"] != null && !string.IsNullOrWhiteSpace(dr["IsURL"].ToString()))
                            {
                                isURL = Convert.ToBoolean(dr["IsURL"].ToString());
                            }
                            if (dtSumDtlRecord.Columns.Contains("URLs") && dr["URLs"] != null && !string.IsNullOrWhiteSpace(dr["URLs"].ToString()))
                            {
                                urls = dr["URLs"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("URLIconPath") && dr["URLIconPath"] != null && !string.IsNullOrWhiteSpace(dr["URLIconPath"].ToString()))
                            {
                                urlIconPath = model.domainUrl + "" + dr["URLIconPath"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("IsWidget") && dr["IsWidget"] != null && !string.IsNullOrWhiteSpace(dr["IsWidget"].ToString()))
                            {
                                isWidget = Convert.ToBoolean(dr["IsWidget"].ToString());
                            }
                            if (dtSumDtlRecord.Columns.Contains("ChartType") && dr["ChartType"] != null && !string.IsNullOrWhiteSpace(dr["ChartType"].ToString()))
                            {
                                chartTyp = Convert.ToInt16(dr["ChartType"].ToString());
                            }
                            if (dtSumDtlRecord.Columns.Contains("Label1") && dr["Label1"] != null && !string.IsNullOrWhiteSpace(dr["Label1"].ToString()))
                            {
                                label1 = dr["Label1"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("Value1") && dr["Value1"] != null && !string.IsNullOrWhiteSpace(dr["Value1"].ToString()))
                            {
                                value1 = dr["Value1"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("Label2") && dr["Label2"] != null && !string.IsNullOrWhiteSpace(dr["Label2"].ToString()))
                            {
                                label2 = dr["Label2"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("Value2") && dr["Value2"] != null && !string.IsNullOrWhiteSpace(dr["Value2"].ToString()))
                            {
                                value2 = dr["Value2"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("Label3") && dr["Label3"] != null && !string.IsNullOrWhiteSpace(dr["Label3"].ToString()))
                            {
                                label3 = dr["Label3"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("Value3") && dr["Value3"] != null && !string.IsNullOrWhiteSpace(dr["Value3"].ToString()))
                            {
                                value3 = dr["Value3"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("FilterDashboard") && dr["FilterDashboard"] != null && !string.IsNullOrWhiteSpace(dr["FilterDashboard"].ToString()))
                            {
                                filterdashboard = dr["FilterDashboard"].ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("FilterParameterString") && dr["FilterParameterString"] != null && !string.IsNullOrWhiteSpace(dr["FilterParameterString"].ToString()))
                            {
                                filterParameterString = dr["FilterParameterString"].ToString();
                            }
                            else if (filterParameterString == "")
                            {
                                filterParameterString = model.FilterParameterString; 
                            }
                            if (dtSumDtlRecord.Columns.Contains("SingleChartLine") && dr["SingleChartLine"] != null && !string.IsNullOrWhiteSpace(dr["SingleChartLine"].ToString()))
                            {
                                singleChartLine = Convert.ToInt16(dr["SingleChartLine"].ToString());
                            }
                            if (dtSumDtlRecord.Columns.Contains("UserId") && dr["UserId"] != null && !string.IsNullOrWhiteSpace(dr["UserId"].ToString()))
                            {
                                userID = Convert.ToString(dr["UserId"].ToString());
                            }
                            else
                            {
                                userID = model.UserId.ToString();
                            }
                            if (dtSumDtlRecord.Columns.Contains("HeaderTitleName") && dr["HeaderTitleName"] != null && !string.IsNullOrWhiteSpace(dr["HeaderTitleName"].ToString()))
                            {
                                headertitleName = dr["HeaderTitleName"].ToString();
                            }
                            if (!string.IsNullOrWhiteSpace(spName))
                            {

                                Dictionary<string, string> spParametersGet = new Dictionary<string, string>();
                                #region Get Parameter from SP Name

                                string spNameParameter = spName;
                                if (!string.IsNullOrWhiteSpace(spNameParameter))
                                {
                                    string[] scripts = spNameParameter.Split(",");
                                    foreach (string script in scripts)
                                    {
                                        if (!(string.IsNullOrEmpty(script)))
                                        {
                                            if (script.Contains("[") && script.Contains("]"))
                                            {
                                                string myVal = script;
                                                int Sind = myVal.IndexOf("[");
                                                int Lind = myVal.IndexOf("]");

                                                if (Sind >= 0 && Lind >= 0)
                                                {
                                                    string prmValue = myVal.Substring(Sind);
                                                    string[] scriptValue = prmValue.Split("=");
                                                    if (scriptValue != null && scriptValue.Length > 1)
                                                    {
                                                        spNameParameter = spNameParameter.Replace(prmValue, "");
                                                    }
                                                }
                                            }
                                        }
                                    }

                                    spNameParameter = spNameParameter.Replace("exec", "");
                                    spNameParameter = spNameParameter.Trim();
                                    int lngth2 = 0;
                                    if (spNameParameter.Contains(" "))
                                    {
                                        lngth2 = spNameParameter.IndexOf(" ");
                                    }
                                    if (lngth2 > 0)
                                    {
                                        spNameParameter = spNameParameter.Substring(0, lngth2);
                                    }

                                    if (spNameParameter.Contains("@"))
                                    {
                                        int indx = spNameParameter.IndexOf("@");
                                        spNameParameter = spNameParameter.Substring(0, indx);
                                        spNameParameter = spNameParameter.Trim();
                                    }

                                    spParametersGet = Helpers.GetStoredProcedureParameters(connectionString, spNameParameter);
                                }
                                #endregion
                                string jsonObjects = "";
                                DataTable dtJsonObject = new DataTable();
                                if (model.ObjectRecord != null && model.ObjectRecord.ToString() != "")
                                {
                                    jsonObjects = model.ObjectRecord.ToString();
                                    try
                                    {
                                        jsonObjects = jsonObjects.Replace("=\"", "='").Replace("\" AND", "' AND").Replace("\"\",\"reportTitle", "'\",\"reportTitle");
                                        dtJsonObject = (DataTable)JsonConvert.DeserializeObject(jsonObjects, (typeof(DataTable)));
                                    }
                                    catch { }
                                }

                                NameValueCollection bodyParameter = new NameValueCollection();
                                if (dtJsonObject != null && dtJsonObject.Rows.Count > 0)
                                {
                                    bodyParameter = Helpers.GetQueryParameters(spName, dr, dtJsonObject.Rows[0], ref mspName, spParametersGet);
                                }
                                else
                                {
                                    bodyParameter = Helpers.GetQueryParameters(spName, dr, null, ref mspName, spParametersGet);
                                }
                                Helpers.GetReplaceQueryParameters(ref bodyParameter, spName, "usermasterid", model.UserId.ToString(), ref mspName, spParametersGet);                                
                                Helpers.GetReplaceQueryParameters(ref bodyParameter, spName, "pFilterParameterString", model.FilterParameterString, ref mspName, spParametersGet);
                                Helpers.GetAddNewReplaceQueryParameters(ref bodyParameter, "pUserId", model.UserId.ToString(), spParametersGet);
                                try
                                {
                                    if (bodyParameter != null)
                                    {
                                        string[] scripts = spName.Split(",");
                                        foreach (string script in scripts)
                                        {
                                            if (!(string.IsNullOrEmpty(script)))
                                            {
                                                if (script.Contains("[") && script.Contains("]"))
                                                {
                                                    string myVal = script;
                                                    int Sind = myVal.IndexOf("[");
                                                    int Lind = myVal.IndexOf("]");

                                                    if (Sind >= 0 && Lind >= 0)
                                                    {
                                                        string prmValue = myVal.Substring(Sind);
                                                        string[] scriptValue = prmValue.Split("=");
                                                        if (scriptValue != null && scriptValue.Length > 1)
                                                        {
                                                            string columnName = scriptValue[0].ToString();
                                                            string value = scriptValue[1].ToString();
                                                            columnName = columnName.Replace("[", "").Trim();
                                                            columnName = columnName.Replace("@", "").Trim();
                                                            value = value.Replace("]", "").Trim();
                                                            var parameterName = $"@{columnName}";
                                                            var myBkupParameterName = parameterName;
                                                            parameterName = parameterName.Replace("[", "");
                                                            parameterName = parameterName.Replace("]", "");
                                                            if (!(bodyParameter.AllKeys.Contains(parameterName)))
                                                            {
                                                                string checkParameter = parameterName.ToLower();
                                                                if (!checkParameter.StartsWith("@"))
                                                                {
                                                                    checkParameter = ("@" + parameterName.ToLower());
                                                                }
                                                                if (spParametersGet.ContainsKey(checkParameter))
                                                                {
                                                                    bodyParameter.Add(parameterName, Convert.ToString(value));
                                                                }
                                                            }
                                                            spName = spName.Replace(prmValue, "");
                                                            mspName = mspName.Replace("[" + parameterName + "]", Convert.ToString(value));
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                                catch
                                { }

                                spName = spName.Replace("exec", "");
                                spName = spName.Trim();
                                int lngth = 0;
                                if (spName.Contains(" ") && spName.Contains("@"))
                                {
                                    lngth = spName.IndexOf(" ");
                                }
                                if (lngth > 0)
                                {
                                    spName = spName.Substring(0, lngth);
                                }

                                try
                                {
                                    if (spName.Contains("@"))
                                    {
                                        int indx = spName.IndexOf("@");
                                        spName = spName.Substring(0, indx);
                                        spName = spName.Trim();
                                    }
                                    DataSet dataset = new DataSet();

                                    bool isError = false; 
                                    try
                                    {
                                        dataset = oRP_Dashboard.ExecuteQuerywithDataset(spName, bodyParameter, connectionString);
                                    }
                                    catch
                                    {
                                        isError = true;
                                    }

                                    if (isError)
                                    {
                                        try
                                        {
                                            if (mspName != "" && mspName.Trim() != "")
                                            {
                                                if (!(mspName.ToLower()).StartsWith("exec"))
                                                {
                                                    mspName = "EXEC " + mspName;
                                                }
                                                dataset = oRP_Dashboard.ExecuteCommandwithDataset(mspName, connectionString);
                                                isError = false;
                                            }
                                        }
                                        catch
                                        {
                                            isError = true;
                                        }
                                    }

                                    if (isError == false && dataset != null && dataset.Tables.Count > 0)
                                    {
                                        var bodyResult = dataset.Tables[0];
                                        if (bodyResult?.Rows.Count > 0)
                                        {
                                            srow = srow + 1;
                                            bodyResult.TableName = ("tbleSummaryDetails" + srow.ToString());
                                            if (bodyResult != null && bodyResult.Rows.Count > 0)
                                            {
                                                if (!bodyResult.Columns.Contains("DashboardSettingId"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("DashboardSettingId", typeof(System.Decimal));
                                                    newColumn.DefaultValue = dashboardSettingId;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("FormIds"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("FormIds", typeof(string));
                                                    newColumn.DefaultValue = formIds;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("DrillDown"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("DrillDown", typeof(System.Boolean));
                                                    newColumn.DefaultValue = drillDown;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("IsWidget"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("IsWidget", typeof(System.Boolean));
                                                    newColumn.DefaultValue = isWidget;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("ChartType"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("ChartType", typeof(System.Int16));
                                                    newColumn.DefaultValue = chartTyp;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("TitleName"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("TitleName", typeof(string));
                                                    newColumn.DefaultValue = titleName;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("DrillDownSPName"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("DrillDownSPName", typeof(string));
                                                    newColumn.DefaultValue = drillDownSPName;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("URLs"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("URLs", typeof(string));
                                                    newColumn.DefaultValue = urls;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("URLIconPath"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("URLIconPath", typeof(string));
                                                    newColumn.DefaultValue = urlIconPath;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("IsURL"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("IsURL", typeof(System.Boolean));
                                                    newColumn.DefaultValue = isURL;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("Label1"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("Label1", typeof(string));
                                                    newColumn.DefaultValue = label1;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("Value1"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("Value1", typeof(string));
                                                    newColumn.DefaultValue = value1;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("Label2"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("Label2", typeof(string));
                                                    newColumn.DefaultValue = label2;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("Value2"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("Value2", typeof(string));
                                                    newColumn.DefaultValue = value2;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("Label3"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("Label3", typeof(string));
                                                    newColumn.DefaultValue = label3;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("Value3"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("Value3", typeof(string));
                                                    newColumn.DefaultValue = value3;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("FilterDashboard"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("FilterDashboard", typeof(string));
                                                    newColumn.DefaultValue = model.FilterDashboard;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("FilterParameterString"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("FilterParameterString", typeof(string));
                                                    newColumn.DefaultValue = model.FilterParameterString;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("SingleChartLine"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("SingleChartLine", typeof(System.Int16));
                                                    newColumn.DefaultValue = singleChartLine;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (!bodyResult.Columns.Contains("HeaderTitleName"))
                                                {
                                                    System.Data.DataColumn newColumn = new System.Data.DataColumn("HeaderTitleName", typeof(string));
                                                    newColumn.DefaultValue = headertitleName;
                                                    bodyResult.Columns.Add(newColumn);
                                                }
                                                if (dataset != null && dataset.Tables.Count > 1 && dataset.Tables[1].Rows.Count > 0)
                                                {
                                                    if (!bodyResult.Columns.Contains("MinValue"))
                                                    {
                                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("MinValue", typeof(string));
                                                        newColumn.DefaultValue = dataset.Tables[1].Rows[0][0];
                                                        bodyResult.Columns.Add(newColumn);
                                                    }
                                                    if (!bodyResult.Columns.Contains("MaxValue"))
                                                    {
                                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("MaxValue", typeof(string));
                                                        newColumn.DefaultValue = dataset.Tables[1].Rows[0][1];
                                                        bodyResult.Columns.Add(newColumn);
                                                    }
                                                    if (!bodyResult.Columns.Contains("ParticleValue"))
                                                    {
                                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("ParticleValue", typeof(string));
                                                        newColumn.DefaultValue = dataset.Tables[1].Rows[0][2];
                                                        bodyResult.Columns.Add(newColumn);
                                                    }
                                                }
                                                DataTable dtNew = bodyResult.Copy();
                                                dsReturnResult.Tables.Add(dtNew);
                                            }
                                        }
                                    }
                                }
                                catch (Exception e)
                                {
                                    ExceptionLog.WriteErrorLog(e);
                                }
                            }
                        }
                    }
                }
                if (dsReturnResult != null && dsReturnResult.Tables.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dsReturnResult;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    //return statusCode;
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        public StatusCode GetDefaultDashboard(long loginUserId)
        {
            StatusCode statusCode = new StatusCode();
            FormIDWise dsReturnResult = new FormIDWise();
            try
            {
                var result = oRP_Dashboard.GetDefaultDashboard(loginUserId, connectionString);                
                if (result != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    //return statusCode;
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        public StatusCode GetDashboardDrillDown(DashboardList model)
        {
            StatusCode statusCode = new StatusCode();
            DataSet dsReturnResult = new DataSet();

            try
            {
                if (model != null && model.DrillDown && model.DrillDownSPName != null && model.DrillDownSPName != string.Empty)
                {
                    decimal idDetails = 0;
                    int srow = 0;
                    string formIds = "";
                    decimal dashboardSettingId = 0;                   
                    bool drillDown = false;
                    string drillDownSPName = "";
                    string parameterString = "";
                    string reportGroupBy = "";
                    string filterdashboard = "";
                    string titleName = "";
                    string filter = "";
                    string spName = "";
                    string mspName = "";
                    string filterParameterString = model.FilterParameterString;
                    string reportTitle = model.TitleName;

                    DataTable DT = new DataTable();
                    DT.Columns.Add("ParameterString");
                    DT.Columns.Add("ReportGroupBy");
                    DT.Columns.Add("FilterDashboard");
                    DT.Columns.Add("Filter");
                    DT.Columns.Add("FilterParameterString");
                    DT.Columns.Add("UserId");
                    DT.Columns.Add("reportTitle");

                    DataRow dr = DT.NewRow();
                    dr["ParameterString"] = "";
                    dr["ReportGroupBy"] = "";
                    dr["FilterDashboard"] = "";
                    dr["Filter"] = "";
                    dr["FilterParameterString"] = model.FilterParameterString;
                    dr["UserId"] = model.UserId;
                    dr["reportTitle"] = model.TitleName;

                    spName = model.DrillDownSPName;
                    mspName = model.DrillDownSPName;
                    dashboardSettingId = Convert.ToDecimal(model.DashboardSettingId);
                    drillDown = Convert.ToBoolean(model.DrillDown);
                    drillDownSPName = model.DrillDownSPName.ToString();
                    Dictionary<string, string> spParametersGet = new Dictionary<string, string>();
                    #region Get Parameter from SP Name

                    string spNameParameter = spName;
                    if (!string.IsNullOrWhiteSpace(spNameParameter))
                    {
                        string[] scripts = spNameParameter.Split(",");
                        foreach (string script in scripts)
                        {
                            if (!(string.IsNullOrEmpty(script)))
                            {
                                if (script.Contains("[") && script.Contains("]"))
                                {
                                    string myVal = script;
                                    int Sind = myVal.IndexOf("[");
                                    int Lind = myVal.IndexOf("]");

                                    if (Sind >= 0 && Lind >= 0)
                                    {
                                        string prmValue = myVal.Substring(Sind);
                                        string[] scriptValue = prmValue.Split("=");
                                        if (scriptValue != null && scriptValue.Length > 1)
                                        {
                                            spNameParameter = spNameParameter.Replace(prmValue, "");
                                        }
                                    }
                                }
                            }
                        }

                        spNameParameter = spNameParameter.Replace("exec", "");
                        spNameParameter = spNameParameter.Trim();
                        int lngth = 0;
                        if (spNameParameter.Contains(" "))
                        {
                            lngth = spNameParameter.IndexOf(" ");
                        }
                        if (lngth > 0)
                        {
                            spNameParameter = spNameParameter.Substring(0, lngth);
                        }

                        if (spNameParameter.Contains("@"))
                        {
                            int indx = spNameParameter.IndexOf("@");
                            spNameParameter = spNameParameter.Substring(0, indx);
                            spNameParameter = spNameParameter.Trim();
                        }

                        spParametersGet = Helpers.GetStoredProcedureParameters(connectionString, spNameParameter);
                    }
                   #endregion

                    if (model.TitleName != null && !string.IsNullOrWhiteSpace(model.TitleName.ToString()))
                    {
                        titleName = model.TitleName.ToString();
                    }

                    if (model.ParameterString != null && !string.IsNullOrWhiteSpace(model.ParameterString.ToString()))
                    {
                        parameterString = model.ParameterString.ToString();
                        dr["ParameterString"] = model.ParameterString.ToString();
                    }
                    else
                    {
                        dr["ParameterString"] = "";
                    }

                    if (model.ReportGroupBy != null && !string.IsNullOrWhiteSpace(model.ReportGroupBy.ToString()))
                    {
                        reportGroupBy = model.ReportGroupBy.ToString();
                        dr["ReportGroupBy"] = model.ReportGroupBy.ToString();
                    }
                    else
                    {
                        dr["ReportGroupBy"] = "";
                    }

                    if (model.Filter != null && !string.IsNullOrWhiteSpace(model.Filter.ToString()))
                    {
                        filter = model.Filter.ToString();
                        dr["Filter"] = model.Filter.ToString();
                    }
                    else
                    {
                        dr["Filter"] = "";
                    }

                    if (model.FilterDashboard != null && !string.IsNullOrWhiteSpace(model.FilterDashboard.ToString()))
                    {
                        filterdashboard = model.FilterDashboard.ToString();
                        dr["FilterDashboard"] = model.FilterDashboard.ToString();
                    }
                    else
                    {
                        dr["FilterDashboard"] = "";
                    }

                    if (model.FilterParameterString != null && !string.IsNullOrWhiteSpace(model.FilterParameterString.ToString()))
                    {
                        filterParameterString = model.FilterParameterString.ToString();
                        dr["FilterParameterString"] = model.FilterParameterString.ToString();
                    }
                    else
                    {
                        dr["FilterParameterString"] = "";
                    }

                    string oldReportTitle = "";
                    if (!string.IsNullOrWhiteSpace(spName))
                    {
                        string jsonObjects = "";
                        DataTable dtJsonObject = new DataTable();
                        if (model.ObjectRecord != null && model.ObjectRecord.ToString() != "")
                        {
                            jsonObjects = model.ObjectRecord.ToString();
                            try
                            {
                                jsonObjects = jsonObjects.Replace("=\"", "='").Replace("\" AND", "' AND").Replace("\"\",\"reportTitle", "'\",\"reportTitle");
                                dtJsonObject = (DataTable)JsonConvert.DeserializeObject(jsonObjects, (typeof(DataTable)));
                            }
                            catch { }
                        }

                        NameValueCollection bodyParameter = new NameValueCollection();
                        if (dtJsonObject != null && dtJsonObject.Rows.Count > 0)
                        {
                            if (dtJsonObject.Columns.Contains("TitleDrillDown"))
                            {
                                oldReportTitle = dtJsonObject.Rows[0]["TitleDrillDown"].ToString();
                            }
                            else
                            {
                                oldReportTitle = "";
                            }

                            if (dtJsonObject.Columns.Contains("reportTitle"))
                            {
                                reportTitle = dtJsonObject.Rows[0]["reportTitle"].ToString();
                            }
                            else
                            {
                                reportTitle = "";
                            }                                                        
                            bodyParameter = Helpers.GetQueryParameters(spName, dr, dtJsonObject.Rows[0], ref mspName, spParametersGet);
                        }
                        else
                        {
                            bodyParameter = Helpers.GetQueryParameters(spName, dr, null, ref mspName, spParametersGet);
                        }
                        Helpers.GetReplaceQueryParameters(ref bodyParameter, spName, "usermasterid", model.UserId.ToString(), ref mspName, spParametersGet);                        
                        Helpers.GetReplaceQueryParameters(ref bodyParameter, spName, "pFilterParameterString", model.FilterParameterString, ref mspName, spParametersGet);
                        Helpers.GetAddNewReplaceQueryParameters(ref bodyParameter, "pUserId", model.UserId.ToString(), spParametersGet);
                        try
                        {
                            if (bodyParameter != null)
                            {
                                string[] scripts = spName.Split(",");
                                foreach (string script in scripts)
                                {
                                    if (!(string.IsNullOrEmpty(script)))
                                    {
                                        if (script.Contains("[") && script.Contains("]"))
                                        {
                                            string myVal = script;
                                            int Sind = myVal.IndexOf("[");
                                            int Lind = myVal.IndexOf("]");

                                            if (Sind >= 0 && Lind >= 0)
                                            {
                                                string prmValue = myVal.Substring(Sind);
                                                string[] scriptValue = prmValue.Split("=");
                                                if (scriptValue != null && scriptValue.Length > 1)
                                                {
                                                    string columnName = scriptValue[0].ToString();
                                                    string value = scriptValue[1].ToString();
                                                    columnName = columnName.Replace("[", "").Trim();
                                                    columnName = columnName.Replace("@", "").Trim();
                                                    value = value.Replace("]", "").Trim();
                                                    var parameterName = $"@{columnName}";
                                                    var myBkupParameterName = parameterName;
                                                    parameterName = parameterName.Replace("[", "");
                                                    parameterName = parameterName.Replace("]", "");
                                                    if (!(bodyParameter.AllKeys.Contains(parameterName)))
                                                    {
                                                        string checkParameter = parameterName.ToLower();
                                                        if (!checkParameter.StartsWith("@"))
                                                        {
                                                            checkParameter = ("@" + parameterName.ToLower());
                                                        }
                                                        if (spParametersGet.ContainsKey(checkParameter))
                                                        {
                                                            bodyParameter.Add(parameterName, Convert.ToString(value));
                                                        }
                                                    }
                                                    spName = spName.Replace(prmValue, "");
                                                    mspName = mspName.Replace("[" + myBkupParameterName + "]", Convert.ToString(value));
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        catch
                        { }

                        spName = spName.Replace("exec", "");
                        spName = spName.Trim();
                        int lngth = 0;
                        if (spName.Contains(" "))
                        {
                            lngth = spName.IndexOf(" ");
                        }
                        if (lngth > 0)
                        {
                            spName = spName.Substring(0, lngth);
                        }
                        try
                        {
                            if (spName.Contains("@"))
                            {
                                int indx = spName.IndexOf("@");
                                spName = spName.Substring(0, indx);
                                spName = spName.Trim();
                            }                            
                            DataTable bodyResult = new DataTable();

                            bool isError = false;
                            try
                            {
                                bodyResult = oRP_Dashboard.ExecuteQuery(spName, bodyParameter, connectionString);
                            }
                            catch
                            {
                                isError = true;
                            }

                            if (isError)
                            {
                                try
                                {
                                    if (mspName != "" && mspName.Trim() != "")
                                    {
                                        if (!(mspName.ToLower()).StartsWith("exec"))
                                        {
                                            mspName = "EXEC " + mspName;
                                        }
                                        DataSet dsRecord = oRP_Dashboard.ExecuteCommandwithDataset(mspName, connectionString);
                                        if (dsRecord != null && dsRecord.Tables.Count > 0)
                                        {
                                            bodyResult = dsRecord.Tables[0];
                                            isError = false;
                                        }
                                    }
                                }
                                catch
                                {
                                    isError = true;
                                }
                            }

                            if (isError == false && bodyResult?.Rows.Count > 0)
                            {
                                srow = srow + 1;
                                bodyResult.TableName = ("tbleSummaryDetails" + srow.ToString());
                                if (bodyResult != null && bodyResult.Rows.Count > 0)
                                {
                                    if (!bodyResult.Columns.Contains("DashboardSettingId"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("DashboardSettingId", typeof(System.Decimal));
                                        newColumn.DefaultValue = dashboardSettingId;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("FormIds"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("FormIds", typeof(string));
                                        newColumn.DefaultValue = formIds;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("DrillDown"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("DrillDown", typeof(System.Boolean));
                                        newColumn.DefaultValue = drillDown;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("DrillDownSPName"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("DrillDownSPName", typeof(string));
                                        newColumn.DefaultValue = drillDownSPName;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("ParameterString"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("ParameterString", typeof(string));
                                        newColumn.DefaultValue = parameterString;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("ReportGroupBy"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("ReportGroupBy", typeof(string));
                                        newColumn.DefaultValue = reportGroupBy;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("FilterDashboard"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("FilterDashboard", typeof(string));
                                        newColumn.DefaultValue = model.FilterDashboard;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("FilterParameterString"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("FilterParameterString", typeof(string));
                                        newColumn.DefaultValue = model.FilterParameterString;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("reportTitle"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("reportTitle", typeof(string));
                                        if(oldReportTitle != "")
                                        {
                                            newColumn.DefaultValue = reportTitle + " > " +  oldReportTitle;
                                        }
                                        else
                                        {
                                            newColumn.DefaultValue = reportTitle;
                                        }

                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    if (!bodyResult.Columns.Contains("Filter"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("Filter", typeof(string));
                                        newColumn.DefaultValue = filter;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    else
                                    {
                                        for (int row = 0; row < bodyResult.Rows.Count; row++)
                                        {
                                            bodyResult.Rows[row]["Filter"] = (bodyResult.Rows[row]["Filter"] + " " + model.FilterDashboard);
                                        }
                                    }

                                    if (!bodyResult.Columns.Contains("TitleName"))
                                    {
                                        System.Data.DataColumn newColumn = new System.Data.DataColumn("TitleName", typeof(string));
                                        newColumn.DefaultValue = titleName;
                                        bodyResult.Columns.Add(newColumn);
                                    }
                                    dsReturnResult.Tables.Add(bodyResult.Copy());
                                }
                            }
                        }
                        catch (Exception e)
                        {
                            ExceptionLog.WriteErrorLog(e);
                        }
                    }

                }

                if (dsReturnResult != null && dsReturnResult.Tables.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = dsReturnResult;
                    return statusCode;
                }

                statusCode.Code = (int)HttpStatusCode.BadRequest;
                statusCode.Message = MessageResources.DataNotFound;
                statusCode.Error.Message = MessageResources.DataNotFound;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }
            return statusCode;
        }

        public StatusCode SearchbyCompany(CompanyMasterGet myCompanyMasterList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {                
                var dtCompany = oRP_Dashboard.SearchbyCompany(myCompanyMasterList,connectionString);
                if (dtCompany != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtCompany;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "COMPANYDET404";
                    statusCode.Error.Message = "Company details not found.";
                    statusCode.Message = "Company details not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        public StatusCode SearchbyBranch(BranchMasterGet BranchMasterList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {                
                var dtCompany = oRP_Dashboard.SearchbyBranch(BranchMasterList, connectionString);
                if (dtCompany != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtCompany;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "BRANCHDET404";
                    statusCode.Error.Message = "Branch details not found.";
                    statusCode.Message = "Branch details not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        public StatusCode SearchbyDivision(DivisionMasterGet DivisionMasterList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {                
                var dtCompany = oRP_Dashboard.SearchbyDivision(DivisionMasterList, connectionString);
                if (dtCompany != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtCompany;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "DIVISIONDET404";
                    statusCode.Error.Message = "Division details not found.";
                    statusCode.Message = "Division details not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        #endregion
    }
}
