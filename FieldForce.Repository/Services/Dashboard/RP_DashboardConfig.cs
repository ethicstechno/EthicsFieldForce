using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using FieldForceWeb.Model.Dashboard;
using FieldForceWeb.Repository.ServiceContracts.Dashboard;

namespace FieldForceWeb.Repository.Services.Dashboard
{
    public class RP_DashboardConfig : IRP_DashboardConfig
    {
        private readonly SqlDbConnection context;

        public RP_DashboardConfig()
        {
            context = new SqlDbConnection();
        }

        public RP_DashboardConfig(SqlDbConnection _context)
        {
            context = _context;
        }

        public DataSet GetDashboardLayout(decimal dashboardComponentId, decimal formId, string connectionString)
        {
            DataSet ds = new DataSet();
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardLayoutGet";
            parameter.CommandType = CommandType.StoredProcedure;
            parameter.AddParam("@dashboardComponentId", dashboardComponentId, DbType.Decimal);
            parameter.AddParam("@formId", formId, DbType.Decimal);
            context.FillDataSet(connectionString, ds, parameter);
            return ds;
        }

        public DataSet GetDashboardComponentFilter(decimal dashboardComponentId, string connectionString)
        {
            DataSet ds = new DataSet();
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardComponentFilterGet";
            parameter.CommandType = CommandType.StoredProcedure;
            parameter.AddParam("@dashboardComponentId", dashboardComponentId, DbType.Decimal);
            context.FillDataSet(connectionString, ds, parameter);
            return ds;
        }

        public DashboardComponent? DashboardComponentGet(decimal dashboardComponentId, decimal formId, string connectionString)
        {
            DataSet ds = new DataSet();
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardComponentGet";
            parameter.CommandType = CommandType.StoredProcedure;
            parameter.AddParam("@dashboardComponentId", dashboardComponentId, DbType.Decimal);
            parameter.AddParam("@formId", formId, DbType.Decimal);
            context.FillDataSet(connectionString, ds, parameter);

            if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
            {
                DataRow row = ds.Tables[0].Rows[0];
                return new DashboardComponent
                {
                    DashboardComponentId = Convert.ToDecimal(row["DashboardComponentId"]),
                    ComponentTitle = Convert.ToString(row["ComponentTitle"]) ?? string.Empty,
                    ComponentTypeId = Convert.ToInt16(row["ComponentTypeId"]),
                    ResultStoreProcedure = row["ResultStoreProcedure"] == DBNull.Value ? null : Convert.ToString(row["ResultStoreProcedure"]),
                    DrilldownStoreProcedure = row["DrilldownStoreProcedure"] == DBNull.Value ? null : Convert.ToString(row["DrilldownStoreProcedure"]),
                    ResultAPIURL = row["ResultAPIURL"] == DBNull.Value ? null : Convert.ToString(row["ResultAPIURL"]),
                    ChartSettingsJson = row.Table.Columns.Contains("ChartSettingsJson") && row["ChartSettingsJson"] != DBNull.Value ? Convert.ToString(row["ChartSettingsJson"]) : null,
                    RefreshIntervalSecond = row["RefreshIntervalSecond"] == DBNull.Value ? (int?)null : Convert.ToInt32(row["RefreshIntervalSecond"]),
                    IsFilterEnabled = Convert.ToBoolean(row["IsFilterEnabled"]),
                    IsFullscreenEnabled = Convert.ToBoolean(row["IsFullscreenEnabled"]),
                    IsExcelExportEnabled = Convert.ToBoolean(row["IsExcelExportEnabled"]),
                    IsPdfExportEnabled = Convert.ToBoolean(row["IsPdfExportEnabled"]),
                    SourceFormId = Convert.ToDecimal(row["SourceFormId"]),
                    ClientId = row["ClientId"] == DBNull.Value ? (decimal?)null : Convert.ToDecimal(row["ClientId"]),
                    IsActive = Convert.ToBoolean(row["IsActive"]),
                    IsDeleted = Convert.ToBoolean(row["IsDeleted"]),
                    ChartType = row["ChartType"] == DBNull.Value ? null : Convert.ToString(row["ChartType"]),
                    MappingListJson = row.Table.Columns.Contains("MappingListJson") && row["MappingListJson"] != DBNull.Value ? Convert.ToString(row["MappingListJson"]) : null,
                    MappingJson = row.Table.Columns.Contains("MappingListJson") && row["MappingListJson"] != DBNull.Value ? Convert.ToString(row["MappingListJson"]) : null
                };
            }
            return null;
        }

        public decimal DashboardComponentFilterInsertUpdate(DashboardComponentFilter modal, string connectionString)
        {
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardComponentFilterInsertUpdate";
            parameter.CommandType = CommandType.StoredProcedure;

            parameter.AddParam("@dashboardComponentFilterId", modal.DashboardComponentFilterId, DbType.Decimal);
            parameter.AddParam("@dashboardComponentId", modal.DashboardComponentId, DbType.Decimal);
            parameter.AddParam("@controlName", modal.ControlName, DbType.String);
            parameter.AddParam("@controlType", modal.ControlType, DbType.String);
            parameter.AddParam("@fieldName", string.IsNullOrEmpty(modal.FieldName) ? DBNull.Value : (object)modal.FieldName, DbType.String);
            parameter.AddParam("@fieldCaption", string.IsNullOrEmpty(modal.FieldCaption) ? DBNull.Value : (object)modal.FieldCaption, DbType.String);
            parameter.AddParam("@dataType", string.IsNullOrEmpty(modal.DataType) ? DBNull.Value : (object)modal.DataType, DbType.String);
            parameter.AddParam("@lookupSource", string.IsNullOrEmpty(modal.LookupSource) ? DBNull.Value : (object)modal.LookupSource, DbType.String);
            parameter.AddParam("@lookupCode", string.IsNullOrEmpty(modal.LookupCode) ? DBNull.Value : (object)modal.LookupCode, DbType.String);
            parameter.AddParam("@lookupQuery", string.IsNullOrEmpty(modal.LookupQuery) ? DBNull.Value : (object)modal.LookupQuery, DbType.String);
            parameter.AddParam("@defaultValue", string.IsNullOrEmpty(modal.DefaultValue) ? DBNull.Value : (object)modal.DefaultValue, DbType.String);
            parameter.AddParam("@defaultQuery", string.IsNullOrEmpty(modal.DefaultQuery) ? DBNull.Value : (object)modal.DefaultQuery, DbType.String);
            parameter.AddParam("@searchCriteria", string.IsNullOrEmpty(modal.SearchCriteria) ? DBNull.Value : (object)modal.SearchCriteria, DbType.String);
            parameter.AddParam("@displayOrder", modal.DisplayOrder, DbType.Int32);
            parameter.AddParam("@isActive", modal.IsActive, DbType.Boolean);
            parameter.AddParam("@isDeleted", modal.IsDeleted, DbType.Boolean);
            parameter.AddParam("@isMandatory", modal.IsMandatory, DbType.Boolean);
            parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);

            ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
            if (arrayList != null && arrayList.Count > 0)
            {
                return Convert.ToDecimal(arrayList[0]);
            }
            return 0;
        }

        public bool DashboardComponentFilterDelete(decimal filterId, decimal dashboardComponentId, decimal userMasterId, string deletedDeviceId, string connectionString)
        {
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardComponentFilterDelete";
            parameter.CommandType = CommandType.StoredProcedure;
            parameter.AddParam("@dashboardComponentFilterId", filterId, DbType.Decimal);
            parameter.AddParam("@dashboardComponentId", dashboardComponentId, DbType.Decimal);
            parameter.AddParam("@userMasterId", userMasterId, DbType.Decimal);
            parameter.AddParam("@deletedDeviceId", string.IsNullOrEmpty(deletedDeviceId) ? DBNull.Value : (object)deletedDeviceId, DbType.String);
            parameter.AddParam("@returnValue", 0, DbType.Int32, ParameterDirection.Output);
            ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
            return (arrayList != null && arrayList.Count > 0 && Convert.ToInt32(arrayList[0]) > 0);
        }

        public decimal DashboardComponentInsertUpdate(DashboardComponent modal, string connectionString, decimal entryUserMasterId, string entryVersion, SqlDbConnection context2)
        {
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardComponentInsertUpdate";
            parameter.CommandType = CommandType.StoredProcedure;

            parameter.AddParam("@dashboardComponentId", modal.DashboardComponentId, DbType.Decimal);
            parameter.AddParam("@componentTitle", modal.ComponentTitle, DbType.String);
            parameter.AddParam("@componentTypeId", modal.ComponentTypeId, DbType.Int16);
            parameter.AddParam("@resultStoreProcedure", string.IsNullOrEmpty(modal.ResultStoreProcedure) ? DBNull.Value : (object)modal.ResultStoreProcedure, DbType.String);
            parameter.AddParam("@DrilldownStoreProcedure", string.IsNullOrEmpty(modal.DrilldownStoreProcedure) ? DBNull.Value : (object)modal.DrilldownStoreProcedure, DbType.String);
            parameter.AddParam("@resultAPIURL", string.IsNullOrEmpty(modal.ResultAPIURL) ? DBNull.Value : (object)modal.ResultAPIURL, DbType.String);
            parameter.AddParam("@chartSettingsJson", string.IsNullOrEmpty(modal.ChartSettingsJson) ? DBNull.Value : (object)modal.ChartSettingsJson, DbType.String);
            parameter.AddParam("@refreshIntervalSecond", modal.RefreshIntervalSecond.HasValue ? (object)modal.RefreshIntervalSecond.Value : DBNull.Value, DbType.Int32);
            parameter.AddParam("@isFilterEnabled", modal.IsFilterEnabled, DbType.Boolean);
            parameter.AddParam("@isFullscreenEnabled", modal.IsFullscreenEnabled, DbType.Boolean);
            parameter.AddParam("@isExcelExportEnabled", modal.IsExcelExportEnabled, DbType.Boolean);
            parameter.AddParam("@isPdfExportEnabled", modal.IsPdfExportEnabled, DbType.Boolean);
            parameter.AddParam("@chartType", string.IsNullOrEmpty(modal.ChartType) ? DBNull.Value : (object)modal.ChartType, DbType.String);
            parameter.AddParam("@sourceFormId", modal.SourceFormId, DbType.Decimal);
            parameter.AddParam("@placementRowIndex", modal.PlacementRowIndex.HasValue ? (object)modal.PlacementRowIndex.Value : DBNull.Value, DbType.Int32);
            parameter.AddParam("@placementColumnIndex", modal.PlacementColumnIndex.HasValue ? (object)modal.PlacementColumnIndex.Value : DBNull.Value, DbType.Int32);
            parameter.AddParam("@displayOrder", modal.DisplayOrder.HasValue ? (object)modal.DisplayOrder.Value : DBNull.Value, DbType.Int32);
            parameter.AddParam("@width", modal.Width.HasValue ? (object)modal.Width.Value : DBNull.Value, DbType.Int32);
            parameter.AddParam("@height", modal.Height.HasValue ? (object)modal.Height.Value : DBNull.Value, DbType.Int32);
            parameter.AddParam("@mappingJson", string.IsNullOrEmpty(modal.MappingJson) ? DBNull.Value : (object)modal.MappingJson, DbType.String);
            parameter.AddParam("@clientId", modal.ClientId.HasValue ? (object)modal.ClientId.Value : DBNull.Value, DbType.Decimal);
            parameter.AddParam("@isActive", modal.IsActive, DbType.Boolean);
            parameter.AddParam("@isDeleted", modal.IsDeleted, DbType.Boolean);

            parameter.AddParam("@createdByUserMasterId", modal.CreatedByUserMasterId, DbType.Decimal);
            parameter.AddParam("@createdDateTime", string.IsNullOrEmpty(modal.CreatedDateTime) ? DBNull.Value : (object)modal.CreatedDateTime, DbType.DateTime);
            parameter.AddParam("@createdDeviceId", string.IsNullOrEmpty(modal.CreatedDeviceId) ? DBNull.Value : (object)modal.CreatedDeviceId, DbType.String);
            parameter.AddParam("@createdAppVersion", string.IsNullOrEmpty(modal.CreatedAppVersion) ? DBNull.Value : (object)modal.CreatedAppVersion, DbType.String);

            parameter.AddParam("@updatedByUserMasterId", modal.UpdatedByUserMasterId.HasValue ? (object)modal.UpdatedByUserMasterId.Value : DBNull.Value, DbType.Decimal);
            parameter.AddParam("@updatedDateTime", string.IsNullOrEmpty(modal.UpdatedDateTime) ? DBNull.Value : (object)modal.UpdatedDateTime, DbType.DateTime);
            parameter.AddParam("@updatedDeviceId", string.IsNullOrEmpty(modal.UpdatedDeviceId) ? DBNull.Value : (object)modal.UpdatedDeviceId, DbType.String);
            parameter.AddParam("@updatedAppVersion", string.IsNullOrEmpty(modal.UpdatedAppVersion) ? DBNull.Value : (object)modal.UpdatedAppVersion, DbType.String);

            parameter.AddParam("@deletedByUserMasterId", modal.DeletedByUserMasterId.HasValue ? (object)modal.DeletedByUserMasterId.Value : DBNull.Value, DbType.Decimal);
            parameter.AddParam("@deletedDateTime", string.IsNullOrEmpty(modal.DeletedDateTime) ? DBNull.Value : (object)modal.DeletedDateTime, DbType.DateTime);
            parameter.AddParam("@deletedDeviceId", string.IsNullOrEmpty(modal.DeletedDeviceId) ? DBNull.Value : (object)modal.DeletedDeviceId, DbType.String);

            parameter.AddParam("@entryVersion", string.IsNullOrEmpty(entryVersion) ? DBNull.Value : (object)entryVersion, DbType.String);
            parameter.AddParam("@entryUserMasterId", entryUserMasterId, DbType.Decimal);

            parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);

            ArrayList arrayList = context2.ExecuteNonQuery(connectionString, parameter);
            if (arrayList != null && arrayList.Count > 0)
            {
                modal.DashboardComponentId = Convert.ToDecimal(arrayList[0]);
                return modal.DashboardComponentId;
            }
            return 0;
        }

        public bool DashboardComponentDelete(DashboardDeleteRequest masterDelete, string connectionString)
        {
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardComponentDelete";
            parameter.CommandType = CommandType.StoredProcedure;
            parameter.AddParam("@dashboardComponentId", masterDelete.Id, DbType.Decimal);
            parameter.AddParam("@userMasterId", masterDelete.UserMasterId, DbType.Decimal);
            parameter.AddParam("@formId", masterDelete.FormId, DbType.Decimal);
            parameter.AddParam("@deletedDeviceId", string.IsNullOrEmpty(masterDelete.DeletedDeviceId) ? DBNull.Value : (object)masterDelete.DeletedDeviceId, DbType.String);
            parameter.AddParam("@returnValue", 0, DbType.Int32, ParameterDirection.Output);
            ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
            return (arrayList != null && arrayList.Count > 0 && Convert.ToInt32(arrayList[0]) > 0);
        }

        public DataSet GetDashboardData(string spName, Dictionary<string, object> parameters, string connectionString)
        {
            var spParams = new Dictionary<string, DbType>(StringComparer.OrdinalIgnoreCase);
            bool schemaLoaded = false;
            try
            {
                DataSet schemaDs = new DataSet();
                Parameter schemaParam = new Parameter();
                string safeSpName = spName.Replace("'", "''");
                schemaParam.CommandText = $@"
                    SELECT p.name AS ParameterName, t.name AS TypeName 
                    FROM sys.parameters p 
                    INNER JOIN sys.types t ON p.user_type_id = t.user_type_id 
                    WHERE p.object_id = OBJECT_ID('{safeSpName}')";
                schemaParam.CommandType = CommandType.Text;
                context.FillDataSet(connectionString, schemaDs, schemaParam);

                if (schemaDs != null && schemaDs.Tables.Count > 0)
                {
                    foreach (DataRow row in schemaDs.Tables[0].Rows)
                    {
                        string? paramName = row["ParameterName"]?.ToString();
                        string? typeName = row["TypeName"]?.ToString();
                        if (!string.IsNullOrEmpty(paramName) && !string.IsNullOrEmpty(typeName))
                        {
                            spParams[paramName] = MapSqlTypeToDbType(typeName);
                        }
                    }
                    schemaLoaded = true;
                }
            }
            catch
            {
                schemaLoaded = false;
            }

            DataSet ds = new DataSet();
            Parameter parameter = new Parameter();
            parameter.CommandText = spName;
            parameter.CommandType = CommandType.StoredProcedure;

            if (schemaLoaded)
            {
                foreach (var spParam in spParams)
                {
                    string dbParamName = spParam.Key;
                    DbType dbParamType = spParam.Value;

                    object? rawValue = null;
                    bool isProvided = false;
                    if (parameters != null)
                    {
                        if (parameters.ContainsKey(dbParamName))
                        {
                            rawValue = parameters[dbParamName];
                            isProvided = true;
                        }
                        else
                        {
                            string cleanName = dbParamName.TrimStart('@');
                            if (parameters.ContainsKey(cleanName))
                            {
                                rawValue = parameters[cleanName];
                                isProvided = true;
                            }
                        }
                    }

                    if (isProvided)
                    {
                        object? val = ConvertValueToTargetType(rawValue, dbParamType);
                        parameter.AddParam(dbParamName, val ?? DBNull.Value, dbParamType);
                    }
                }
            }
            else if (parameters != null)
            {
                foreach (var kvp in parameters)
                {
                    string paramName = kvp.Key.StartsWith("@") ? kvp.Key : "@" + kvp.Key;
                    parameter.AddParam(paramName, kvp.Value ?? DBNull.Value);
                }
            }

            context.FillDataSet(connectionString, ds, parameter);
            return ds;
        }

        public DashboardPagedResult<Dictionary<string, object?>> DashboardComponentList(DashboardSearchRequest request, string connectionString)
        {
            DataSet ds = new DataSet();
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardComponentList";
            parameter.CommandType = CommandType.StoredProcedure;
            parameter.AddParam("@searchString", request.SearchString ?? string.Empty);
            parameter.AddParam("@pageIndex", request.PageIndex);
            parameter.AddParam("@pageSize", request.PageSize);
            parameter.AddParam("@formId", request.FormId);
            parameter.AddParam("@userMasterId", request.UserMasterId);
            parameter.AddParam("@userRoleId", request.UserRoleId);
            parameter.AddParam("@sortBy", string.IsNullOrEmpty(request.SortBy) ? DBNull.Value : (object)request.SortBy);
            parameter.AddParam("@sortDirection", string.IsNullOrEmpty(request.SortDirection) ? DBNull.Value : (object)request.SortDirection);

            string? safeFilterCriteria = (string.IsNullOrWhiteSpace(request.FilterCriteria) || request.FilterCriteria.Trim() == "-" || (!request.FilterCriteria.Trim().StartsWith("{") && !request.FilterCriteria.Trim().StartsWith("[")))
                ? null
                : request.FilterCriteria;

            string? safeOtherCriteria = (string.IsNullOrWhiteSpace(request.OtherCriteria) || request.OtherCriteria.Trim() == "-" || (!request.OtherCriteria.Trim().StartsWith("{") && !request.OtherCriteria.Trim().StartsWith("[")))
                ? null
                : request.OtherCriteria;

            parameter.AddParam("@filterCriteria", string.IsNullOrEmpty(safeFilterCriteria) ? DBNull.Value : (object)safeFilterCriteria, DbType.String);
            parameter.AddParam("@otherCriteria", string.IsNullOrEmpty(safeOtherCriteria) ? DBNull.Value : (object)safeOtherCriteria, DbType.String);
            context.FillDataSet(connectionString, ds, parameter);

            int totalCount = 0;
            if (ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                totalCount = Convert.ToInt32(ds.Tables[0].Rows[0]["TotalCount"]);

            var dataList = new List<Dictionary<string, object?>>();
            if (ds.Tables.Count > 1)
            {
                foreach (DataRow row in ds.Tables[1].Rows)
                {
                    var dict = new Dictionary<string, object?>();
                    foreach (DataColumn col in ds.Tables[1].Columns)
                    {
                        dict[col.ColumnName] = row[col] == DBNull.Value ? null : row[col];
                    }
                    dataList.Add(dict);
                }
            }

            return new DashboardPagedResult<Dictionary<string, object?>>
            {
                PageIndex = request.PageIndex,
                PageSize = request.PageSize,
                TotalCount = totalCount,
                Data = dataList
            };
        }

        private DbType MapSqlTypeToDbType(string sqlType)
        {
            switch (sqlType.ToLower())
            {
                case "bit": return DbType.Boolean;
                case "tinyint": return DbType.Byte;
                case "smallint": return DbType.Int16;
                case "int": return DbType.Int32;
                case "bigint": return DbType.Int64;
                case "decimal":
                case "numeric": return DbType.Decimal;
                case "float": return DbType.Double;
                case "real": return DbType.Single;
                case "date": return DbType.Date;
                case "datetime":
                case "datetime2":
                case "smalldatetime": return DbType.DateTime;
                default: return DbType.String;
            }
        }

        private object? ConvertValueToTargetType(object? val, DbType targetType)
        {
            if (val == null || val == DBNull.Value) return null;

            try
            {
                string strVal = val.ToString()?.Trim() ?? string.Empty;
                if (string.IsNullOrEmpty(strVal) || strVal.Equals("null", StringComparison.OrdinalIgnoreCase))
                {
                    return null;
                }

                switch (targetType)
                {
                    case DbType.Boolean:
                        if (bool.TryParse(strVal, out bool b)) return b;
                        if (strVal == "1") return true;
                        if (strVal == "0") return false;
                        break;
                    case DbType.Int16:
                        if (short.TryParse(strVal, out short s)) return s;
                        break;
                    case DbType.Int32:
                        if (int.TryParse(strVal, out int i)) return i;
                        break;
                    case DbType.Int64:
                        if (long.TryParse(strVal, out long l)) return l;
                        break;
                    case DbType.Decimal:
                        if (decimal.TryParse(strVal, out decimal dec)) return dec;
                        break;
                    case DbType.Double:
                        if (double.TryParse(strVal, out double d)) return d;
                        break;
                    case DbType.Single:
                        if (float.TryParse(strVal, out float f)) return f;
                        break;
                    case DbType.Date:
                    case DbType.DateTime:
                    case DbType.DateTime2:
                        if (DateTime.TryParse(strVal, out DateTime dt)) return dt;
                        break;
                }
            }
            catch { }

            return val;
        }

        public DataSet DashboardFilterLookupSearch(string searchString, string connectionString)
        {
            DataSet ds = new DataSet();
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_DashboardFilterLookupSearch";
            parameter.CommandType = CommandType.StoredProcedure;
            parameter.AddParam("@SearchString", string.IsNullOrEmpty(searchString) ? (object)DBNull.Value : searchString);
            context.FillDataSet(connectionString, ds, parameter);
            return ds;
        }

        public DataSet DashboardFilterLookupCodeSearch(string searchString, string connectionString)
        {
            DataSet ds = new DataSet();
            Parameter parameter = new Parameter();
            parameter.CommandText = "ECSP_ControlSettingLookupCodeSearch";
            parameter.CommandType = CommandType.StoredProcedure;
            parameter.AddParam("@SearchString", string.IsNullOrEmpty(searchString) ? (object)DBNull.Value : searchString);
            context.FillDataSet(connectionString, ds, parameter);
            return ds;
        }
    }
}
