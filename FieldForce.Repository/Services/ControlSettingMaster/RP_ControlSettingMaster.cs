using FieldForceWeb.Helper;
using FieldForceWeb.Model.ControlSettingMaster;
using System.Data;
using System.Text.Json;

namespace FieldForceWeb.Repository.Services.ControlSettingMaster
{
    public class RP_ControlSettingMaster
    {
        private readonly SqlDbConnection _context = new();

        public List<ControlSettingItem> Get(decimal formId, decimal userId, string pageName, decimal userRoleId, string connectionString)
        {
            var dt = new DataTable();
            var param = new Parameter
            {
                CommandText = "spControlSettingMaster_Get",
                CommandType = CommandType.StoredProcedure
            };
            param.AddParam("@FormId", formId, DbType.Decimal);
            param.AddParam("@UserId", userId, DbType.Decimal);
            param.AddParam("@PageName", pageName ?? string.Empty, DbType.String);
            param.AddParam("@UserRoleId", userRoleId, DbType.Decimal);

            _context.FillDataTable(connectionString, dt, param);
            return dt.ConvertToList<ControlSettingItem>();
        }

        public void SaveUserOverrides(List<ControlSettingUserRequest> items, string connectionString)
        {
            var dt = new DataTable();
            var json = JsonSerializer.Serialize(items, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

            var param = new Parameter
            {
                CommandText = "spControlSettingUser_InsertUpdate",
                CommandType = CommandType.StoredProcedure
            };
            param.AddParam("@SettingsJson", json, DbType.String);

            _context.FillDataTable(connectionString, dt, param);
        }

        public void SaveRoleOverrides(List<ControlSettingRoleRequest> items, string connectionString)
        {
            var dt = new DataTable();
            var json = JsonSerializer.Serialize(items, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

            var param = new Parameter
            {
                CommandText = "spControlSettingRole_InsertUpdate",
                CommandType = CommandType.StoredProcedure
            };
            param.AddParam("@SettingsJson", json, DbType.String);

            _context.FillDataTable(connectionString, dt, param);
        }

        public decimal SaveMasterField(ControlSettingItem item, string connectionString)
        {
            var dt = new DataTable();
            var param = new Parameter
            {
                CommandText = "spControlSettingMaster_InsertUpdate",
                CommandType = CommandType.StoredProcedure
            };
            param.AddParam("@ControlSettingMasterId", item.ControlSettingMasterId, DbType.Decimal);
            param.AddParam("@FormId", item.FormId, DbType.Decimal);
            param.AddParam("@PageName", item.PageName ?? "ADD", DbType.String);
            param.AddParam("@TabName", item.TabName ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@SectionName", item.SectionName ?? "General Information", DbType.String);
            param.AddParam("@ControlName", string.IsNullOrWhiteSpace(item.ControlName) ? item.FieldName : item.ControlName, DbType.String);
            param.AddParam("@ControlType", item.ControlType ?? "TextBox", DbType.String);
            param.AddParam("@FieldName", item.FieldName, DbType.String);
            param.AddParam("@FieldCaption", item.FieldCaption, DbType.String);
            param.AddParam("@DataType", item.DataType ?? "string", DbType.String);
            param.AddParam("@DefaultValue", item.DefaultValue ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@DisplayOrder", item.DisplayOrder, DbType.Int32);
            param.AddParam("@ColumnWidth", item.ColumnWidth, DbType.Int32);
            param.AddParam("@IsVisible", item.IsVisible, DbType.Boolean);
            param.AddParam("@IsEditable", item.IsEditable, DbType.Boolean);
            param.AddParam("@IsSortable", item.IsSortable, DbType.Boolean);
            param.AddParam("@IsFilterable", item.IsFilterable, DbType.Boolean);
            param.AddParam("@IsMandatory", item.IsMandatory, DbType.Boolean);
            param.AddParam("@MandatoryMessage", item.MandatoryMessage ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@IsActive", item.IsActive, DbType.Boolean);

            _context.FillDataTable(connectionString, dt, param);
            if (dt.Rows.Count > 0 && dt.Columns.Contains("ControlSettingMasterId"))
            {
                return Convert.ToDecimal(dt.Rows[0]["ControlSettingMasterId"]);
            }
            return item.ControlSettingMasterId;
        }

        public object SaveClientOrUdf(ControlSettingClientRequest req, string connectionString)
        {
            var dt = new DataTable();
            var param = new Parameter
            {
                CommandText = "spControlSettingClient_InsertUpdate",
                CommandType = CommandType.StoredProcedure
            };
            param.AddParam("@ControlSettingClientId", req.ControlSettingClientId, DbType.Decimal);
            param.AddParam("@ControlSettingMasterId", req.ControlSettingMasterId ?? (object)DBNull.Value, DbType.Decimal);
            param.AddParam("@FormId", req.FormId, DbType.Decimal);
            param.AddParam("@PageName", req.PageName ?? "ADD", DbType.String);
            param.AddParam("@TabName", req.TabName ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@SectionName", req.SectionName ?? "General Information", DbType.String);
            param.AddParam("@ControlName", string.IsNullOrWhiteSpace(req.ControlName) ? req.FieldName : req.ControlName, DbType.String);
            param.AddParam("@ControlType", req.ControlType ?? "TextBox", DbType.String);
            param.AddParam("@FieldName", req.FieldName, DbType.String);
            param.AddParam("@FieldCaption", req.FieldCaption, DbType.String);
            param.AddParam("@DataType", req.DataType ?? "string", DbType.String);
            param.AddParam("@TableName", req.TableName ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@Formula", req.Formula ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@LookupSource", req.LookupSource ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@LookupOptions", req.LookupOptions ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@DefaultValue", req.DefaultValue ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@MaxLength", req.MaxLength.HasValue && req.MaxLength.Value > 0 ? req.MaxLength.Value : (object)DBNull.Value, DbType.Int32);
            param.AddParam("@DisplayOrder", req.DisplayOrder, DbType.Int32);
            param.AddParam("@ColumnWidth", req.ColumnWidth, DbType.Int32);
            param.AddParam("@IsVisible", req.IsVisible, DbType.Boolean);
            param.AddParam("@IsEditable", req.IsEditable, DbType.Boolean);
            param.AddParam("@IsMandatory", req.IsMandatory, DbType.Boolean);
            param.AddParam("@MandatoryCondition", req.MandatoryCondition ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@MandatoryMessage", req.MandatoryMessage ?? (object)DBNull.Value, DbType.String);
            param.AddParam("@IsUserDefinedField", req.IsUserDefinedField, DbType.Boolean);
            param.AddParam("@UserId", req.UserId, DbType.Decimal);

            _context.FillDataTable(connectionString, dt, param);
            if (dt.Rows.Count > 0)
            {
                return new
                {
                    controlSettingClientId = dt.Columns.Contains("ControlSettingClientId") ? Convert.ToDecimal(dt.Rows[0]["ControlSettingClientId"]) : req.ControlSettingClientId,
                    fieldName = dt.Columns.Contains("FieldName") ? dt.Rows[0]["FieldName"]?.ToString() : req.FieldName
                };
            }
            return new { controlSettingClientId = req.ControlSettingClientId, fieldName = req.FieldName };
        }

        public void DeleteClientOrUdf(decimal id, decimal formId, decimal controlSettingMasterId, decimal userId, string connectionString)
        {
            var dt = new DataTable();
            var param = new Parameter
            {
                CommandText = "spControlSettingClient_Delete",
                CommandType = CommandType.StoredProcedure
            };
            param.AddParam("@ControlSettingClientId", id, DbType.Decimal);
            param.AddParam("@FormId", formId, DbType.Decimal);
            param.AddParam("@ControlSettingMasterId", controlSettingMasterId, DbType.Decimal);
            param.AddParam("@UserId", userId, DbType.Decimal);
            _context.FillDataTable(connectionString, dt, param);
        }

        public void DeleteUserOverride(decimal id, decimal userId, string connectionString, decimal formId = 0)
        {
            if (id <= 0 && formId > 0 && userId > 0)
            {
                using var conn = new System.Data.SqlClient.SqlConnection(connectionString);
                conn.Open();
                using var cmd = conn.CreateCommand();
                cmd.CommandText = @"
UPDATE U
SET U.IsActive = 0,
    U.IsDeleted = 1,
    U.UpdatedByUserMasterId = @UserId,
    U.UpdatedDateTime = GETDATE()
FROM dbo.ControlSettingUser U
INNER JOIN dbo.ControlSettingMaster M ON M.ControlSettingMasterId = U.ControlSettingMasterId
WHERE U.UserMasterId = @UserId
  AND M.FormId = @FormId
  AND U.IsDeleted = 0;";
                cmd.Parameters.AddWithValue("@UserId", userId);
                cmd.Parameters.AddWithValue("@FormId", formId);
                cmd.ExecuteNonQuery();
                return;
            }

            var dt = new DataTable();
            var param = new Parameter
            {
                CommandText = "spControlSettingUser_Delete",
                CommandType = CommandType.StoredProcedure
            };
            param.AddParam("@ControlSettingUserId", id, DbType.Decimal);
            param.AddParam("@UserId", userId, DbType.Decimal);
            _context.FillDataTable(connectionString, dt, param);
        }

        public void SaveHeaderUdf(HeaderUdfSaveRequest req, string connectionString)
        {
            if (string.IsNullOrWhiteSpace(req.TableName) || string.IsNullOrWhiteSpace(req.KeyColumnName) || string.IsNullOrWhiteSpace(req.UdfColumns))
                return;

            var safeTable = System.Text.RegularExpressions.Regex.Replace(req.TableName, "[^A-Za-z0-9_]", "");
            var safeKey = System.Text.RegularExpressions.Regex.Replace(req.KeyColumnName, "[^A-Za-z0-9_]", "");
            if (string.IsNullOrEmpty(safeTable) || string.IsNullOrEmpty(safeKey)) return;

            var udfTable = $"{safeTable}UDF";
            using var conn = new System.Data.SqlClient.SqlConnection(connectionString);
            conn.Open();

            using (var ensureCmd = conn.CreateCommand())
            {
                ensureCmd.CommandText = $@"
IF OBJECT_ID('dbo.{udfTable}', 'U') IS NULL
    CREATE TABLE [dbo].[{udfTable}] ([{safeKey}] NUMERIC(18, 0) NOT NULL PRIMARY KEY);";
                ensureCmd.ExecuteNonQuery();
            }

            foreach (var rawCol in req.UdfColumns.Split(',', StringSplitOptions.RemoveEmptyEntries))
            {
                var col = rawCol.Trim().Trim('[', ']');
                col = System.Text.RegularExpressions.Regex.Replace(col, "[^A-Za-z0-9_]", "");
                if (string.IsNullOrEmpty(col)) continue;
                using var alterCmd = conn.CreateCommand();
                alterCmd.CommandText = $@"
IF COL_LENGTH('dbo.{udfTable}', '{col}') IS NULL
    ALTER TABLE [dbo].[{udfTable}] ADD [{col}] NVARCHAR(MAX) NULL;";
                alterCmd.ExecuteNonQuery();
            }

            using var spCmd = conn.CreateCommand();
            spCmd.CommandText = "spHeaderUDF_InsertUpdate";
            spCmd.CommandType = CommandType.StoredProcedure;
            spCmd.Parameters.AddWithValue("@TableName", safeTable);
            spCmd.Parameters.AddWithValue("@KeyColumnName", safeKey);
            spCmd.Parameters.AddWithValue("@KeyId", req.KeyId);
            spCmd.Parameters.AddWithValue("@UdfColumns", req.UdfColumns);
            spCmd.Parameters.AddWithValue("@UdfValues", req.UdfValues ?? string.Empty);
            spCmd.Parameters.AddWithValue("@UdfUpdateValues", req.UdfUpdateValues ?? string.Empty);
            spCmd.Parameters.AddWithValue("@UserId", req.UserId);
            spCmd.ExecuteNonQuery();
        }

        public Dictionary<string, object?>? GetHeaderUdf(string tableName, string keyColumnName, decimal keyId, string connectionString)
        {
            if (keyId <= 0) return null;
            var safeTable = System.Text.RegularExpressions.Regex.Replace(tableName ?? "", "[^A-Za-z0-9_]", "");
            var safeKey = System.Text.RegularExpressions.Regex.Replace(keyColumnName ?? "", "[^A-Za-z0-9_]", "");
            if (string.IsNullOrEmpty(safeTable) || string.IsNullOrEmpty(safeKey)) return null;

            var udfTable = $"{safeTable}UDF";
            using var conn = new System.Data.SqlClient.SqlConnection(connectionString);
            conn.Open();

            using var cmd = conn.CreateCommand();
            cmd.CommandText = $@"
IF OBJECT_ID('dbo.{udfTable}', 'U') IS NOT NULL
    SELECT TOP 1 * FROM [dbo].[{udfTable}] WHERE [{safeKey}] = @KeyId;";
            cmd.Parameters.AddWithValue("@KeyId", keyId);

            using var reader = cmd.ExecuteReader();
            if (!reader.Read()) return null;

            var dict = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase);
            for (int i = 0; i < reader.FieldCount; i++)
            {
                var colName = reader.GetName(i);
                if (string.Equals(colName, safeKey, StringComparison.OrdinalIgnoreCase)) continue;
                dict[colName] = reader.IsDBNull(i) ? null : reader.GetValue(i);
            }
            return dict.Count > 0 ? dict : null;
        }
    }
}
