using System;
using System.Collections.Generic;
using System.Data;
using System.Net;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Dashboard;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Dashboard;
using FieldForceWeb.Repository.Services.Dashboard;

namespace FieldForceWeb.BLL.Dashboard
{
    public class BLLDashboardConfig
    {
        private readonly IRP_DashboardConfig oRP_Dashboard;

        public BLLDashboardConfig()
        {
            oRP_Dashboard = new RP_DashboardConfig();
        }

        public BLLDashboardConfig(SqlDbConnection _context)
        {
            oRP_Dashboard = new RP_DashboardConfig(_context);
        }

        public StatusCode GetDashboardLayout(decimal dashboardComponentId, decimal formId, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var ds = oRP_Dashboard.GetDashboardLayout(dashboardComponentId, formId, connectionString);
                var resultList = new List<object>();

                if (ds != null && ds.Tables.Count > 0)
                {
                    var configs = ds.Tables[0].ConvertToList<DashboardConfiguration>();
                    var components = ds.Tables.Count > 1 ? ds.Tables[1].ConvertToList<DashboardComponent>() : new List<DashboardComponent>();
                    var filters = ds.Tables.Count > 2 ? ds.Tables[2].ConvertToList<DashboardComponentFilter>() : new List<DashboardComponentFilter>();

                    resultList.Add(configs);
                    resultList.Add(components);
                    resultList.Add(filters);
                }
                else
                {
                    resultList.Add(new List<DashboardConfiguration>());
                    resultList.Add(new List<DashboardComponent>());
                    resultList.Add(new List<DashboardComponentFilter>());
                }

                status.Data = resultList;
                status.Code = (int)HttpStatusCode.OK;
                status.Message = "DashboardLayout fetched successfully.";
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode GetDashboardComponentFilter(decimal dashboardComponentId, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var ds = oRP_Dashboard.GetDashboardComponentFilter(dashboardComponentId, connectionString);
                var filters = ds != null && ds.Tables.Count > 0
                    ? ds.Tables[0].ConvertToList<DashboardComponentFilter>()
                    : new List<DashboardComponentFilter>();

                status.Data = filters;
                status.Code = (int)HttpStatusCode.OK;
                status.Message = "DashboardComponentFilter fetched successfully.";
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode GetDashboardComponent(decimal dashboardComponentId, decimal formId, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var component = oRP_Dashboard.DashboardComponentGet(dashboardComponentId, formId, connectionString);
                if (component != null)
                {
                    status.Data = component;
                    status.Code = (int)HttpStatusCode.OK;
                    status.Message = "DashboardComponent fetched successfully.";
                }
                else
                {
                    status.Code = (int)HttpStatusCode.NotFound;
                    status.Message = "DashboardComponent not found.";
                }
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode DashboardComponentFilterInsertUpdate(DashboardComponentFilter modal, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var id = oRP_Dashboard.DashboardComponentFilterInsertUpdate(modal, connectionString);
                if (id > 0)
                {
                    status.Data = id;
                    status.Code = (int)HttpStatusCode.OK;
                    status.Message = "DashboardComponentFilter saved successfully.";
                }
                else
                {
                    status.Code = (int)HttpStatusCode.NotAcceptable;
                    status.Message = "DashboardComponentFilter not saved.";
                }
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode DashboardComponentFilterDelete(decimal filterId, decimal dashboardComponentId, decimal userMasterId, string deletedDeviceId, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                bool deleted = oRP_Dashboard.DashboardComponentFilterDelete(filterId, dashboardComponentId, userMasterId, deletedDeviceId, connectionString);
                if (deleted)
                {
                    status.Code = (int)HttpStatusCode.OK;
                    status.Message = "DashboardComponentFilter deleted successfully.";
                }
                else
                {
                    status.Code = (int)HttpStatusCode.NotFound;
                    status.Message = "DashboardComponentFilter not found.";
                }
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode DashboardComponentInsertUpdate(DashboardComponent modal, string connectionString, decimal entryUserMasterId, string entryVersion)
        {
            var status = new StatusCode();
            SqlDbConnection contextTransaction = new SqlDbConnection();
            var localRepo = new RP_DashboardConfig(contextTransaction);
            try
            {
                contextTransaction.BeginTransaction(connectionString, IsolationLevel.Serializable);
                modal.DashboardComponentId = localRepo.DashboardComponentInsertUpdate(modal, connectionString, entryUserMasterId, entryVersion, contextTransaction);

                if (modal.DashboardComponentId > 0)
                {
                    contextTransaction.CommitTransaction();
                    status.Data = modal.DashboardComponentId;
                    status.Code = (int)HttpStatusCode.OK;
                    status.Message = "DashboardComponent saved successfully.";
                }
                else
                {
                    contextTransaction.RollbackTransaction();
                    status.Code = (int)HttpStatusCode.NotAcceptable;
                    status.Message = "DashboardComponent not saved.";
                }
            }
            catch (Exception ex)
            {
                try { contextTransaction.RollbackTransaction(); } catch { }
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode DashboardDelete(DashboardDeleteRequest masterDelete, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                bool result = oRP_Dashboard.DashboardComponentDelete(masterDelete, connectionString);
                if (result)
                {
                    status.Code = (int)HttpStatusCode.OK;
                    status.Message = "DashboardComponent deleted successfully.";
                }
                else
                {
                    status.Code = (int)HttpStatusCode.NotFound;
                    status.Message = "DashboardComponent not found.";
                    status.Error = new Error { Code = "DASHBOARDCOMPONENT404", Message = "DashboardComponent not found." };
                }
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode GetDashboardData(string spName, Dictionary<string, object> parameters, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                DataSet ds = oRP_Dashboard.GetDashboardData(spName, parameters, connectionString);
                var dsDict = new Dictionary<string, List<Dictionary<string, object?>>>();
                if (ds != null)
                {
                    foreach (DataTable table in ds.Tables)
                    {
                        var rowsList = new List<Dictionary<string, object?>>();
                        foreach (DataRow row in table.Rows)
                        {
                            var rowDict = new Dictionary<string, object?>();
                            foreach (DataColumn col in table.Columns)
                            {
                                rowDict[col.ColumnName] = row[col] == DBNull.Value ? null : row[col];
                            }
                            rowsList.Add(rowDict);
                        }
                        dsDict[table.TableName] = rowsList;
                    }
                }

                status.Data = dsDict;
                status.Code = (int)HttpStatusCode.OK;
                status.Message = "DashboardData fetched successfully.";
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode DashboardComponentList(DashboardSearchRequest request, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var paged = oRP_Dashboard.DashboardComponentList(request, connectionString);
                if (paged.Data != null && paged.Data.Count > 0)
                {
                    status.Data = paged;
                    status.Code = (int)HttpStatusCode.OK;
                    status.Message = "DashboardComponent list fetched successfully.";
                }
                else
                {
                    status.Code = (int)HttpStatusCode.NotFound;
                    status.Message = "DashboardComponent not found.";
                    status.Error = new Error { Code = "DASHBOARDCOMPONENT404", Message = "DashboardComponent not found." };
                }
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode DashboardFilterLookupSearch(string searchString, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var ds = oRP_Dashboard.DashboardFilterLookupSearch(searchString, connectionString);
                var list = new List<DashboardFilterLookupItem>();

                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    foreach (DataRow row in ds.Tables[0].Rows)
                    {
                        list.Add(new DashboardFilterLookupItem
                        {
                            Value = row["Value"] != DBNull.Value ? row["Value"].ToString() ?? string.Empty : string.Empty,
                            Label = row["Label"] != DBNull.Value ? row["Label"].ToString() ?? string.Empty : string.Empty,
                            Text = ds.Tables[0].Columns.Contains("Text") && row["Text"] != DBNull.Value ? row["Text"].ToString() ?? string.Empty : string.Empty
                        });
                    }
                }

                status.Code = (int)HttpStatusCode.OK;
                status.Data = list;
                status.Message = "LookupSource fetched successfully.";
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }

        public StatusCode DashboardFilterLookupCodeSearch(string searchString, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var ds = oRP_Dashboard.DashboardFilterLookupCodeSearch(searchString, connectionString);
                var list = new List<DashboardFilterLookupItem>();

                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    foreach (DataRow row in ds.Tables[0].Rows)
                    {
                        list.Add(new DashboardFilterLookupItem
                        {
                            Value = row["Value"] != DBNull.Value ? row["Value"].ToString() ?? string.Empty : string.Empty,
                            Label = row["Label"] != DBNull.Value ? row["Label"].ToString() ?? string.Empty : string.Empty,
                            Text = ds.Tables[0].Columns.Contains("Text") && row["Text"] != DBNull.Value ? row["Text"].ToString() ?? string.Empty : string.Empty
                        });
                    }
                }

                status.Code = (int)HttpStatusCode.OK;
                status.Data = list;
                status.Message = "LookupCode fetched successfully.";
            }
            catch (Exception ex)
            {
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
                status.Error = new Error();
                status.Error.GetExceptionError(ex.Message);
            }
            return status;
        }
    }
}
