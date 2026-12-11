using System;
using System.Collections.Generic;
using System.Data;

namespace FieldForceWeb.Repository.Services.MenuMaster
{
    public class MenuLayoutItemDto
    {
        public long MenuLayoutId { get; set; }
        public int ClientId { get; set; }
        public decimal FormId { get; set; }
        public string MenuText { get; set; } = string.Empty;
        public decimal ParentId { get; set; }
        public int DisplayRank { get; set; }
        public bool IsVisible { get; set; }
        public bool IsFolder { get; set; }
        public string MenuType { get; set; } = "M";
        public string NavigationUrl { get; set; } = string.Empty;
        public string Controller { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public string MenuDescription { get; set; } = string.Empty;
        public bool IsOverride { get; set; }
    }

    public class AvailableFormDto
    {
        public decimal FormId { get; set; }
        public string MenuText { get; set; } = string.Empty;
        public string NavigationUrl { get; set; } = string.Empty;
        public string Controller { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public string MenuType { get; set; } = "M";
        public bool IsApplicableClone { get; set; }
    }

    public class RP_MenuLayout
    {
        private readonly SqlDbConnection context;

        public RP_MenuLayout()
        {
            context = new SqlDbConnection();
        }

        public List<MenuLayoutItemDto> Get(int clientId, string connectionString)
        {
            var list = new List<MenuLayoutItemDto>();
            var dt = new DataTable();
            var parameter = new Parameter
            {
                CommandText = "ECSP_MenuLayoutGet",
                CommandType = CommandType.StoredProcedure
            };
            parameter.AddParam("@clientId", clientId, DbType.Int32);
            context.FillDataTable(connectionString, dt, parameter);

            foreach (DataRow row in dt.Rows)
            {
                list.Add(new MenuLayoutItemDto
                {
                    MenuLayoutId = row["MenuLayoutId"] != DBNull.Value ? Convert.ToInt64(row["MenuLayoutId"]) : 0,
                    ClientId = row["ClientId"] != DBNull.Value ? Convert.ToInt32(row["ClientId"]) : clientId,
                    FormId = row["FormId"] != DBNull.Value ? Convert.ToDecimal(row["FormId"]) : 0,
                    MenuText = Convert.ToString(row["MenuText"]) ?? string.Empty,
                    ParentId = row["ParentId"] != DBNull.Value ? Convert.ToDecimal(row["ParentId"]) : 0,
                    DisplayRank = row["DisplayRank"] != DBNull.Value ? Convert.ToInt32(row["DisplayRank"]) : 1,
                    IsVisible = row["IsVisible"] == DBNull.Value || Convert.ToBoolean(row["IsVisible"]),
                    IsFolder = row["IsFolder"] != DBNull.Value && Convert.ToBoolean(row["IsFolder"]),
                    MenuType = Convert.ToString(row["MenuType"]) ?? "M",
                    NavigationUrl = Convert.ToString(row["NavigationUrl"]) ?? string.Empty,
                    Controller = Convert.ToString(row["Controller"]) ?? string.Empty,
                    Action = Convert.ToString(row["Action"]) ?? string.Empty,
                    MenuDescription = Convert.ToString(row["MenuDescription"]) ?? string.Empty,
                    IsOverride = row["IsOverride"] != DBNull.Value && Convert.ToBoolean(row["IsOverride"]),
                });
            }
            return list;
        }

        public void Save(int clientId, string layoutJson, string connectionString)
        {
            var dt = new DataTable();
            var parameter = new Parameter
            {
                CommandText = "ECSP_MenuLayoutInsertUpdate",
                CommandType = CommandType.StoredProcedure
            };
            parameter.AddParam("@clientId", clientId, DbType.Int32);
            parameter.AddParam("@layoutJson", layoutJson, DbType.String);
            context.FillDataTable(connectionString, dt, parameter);
        }

        public void Reset(int clientId, string connectionString)
        {
            var dt = new DataTable();
            var parameter = new Parameter
            {
                CommandText = "ECSP_MenuLayoutReset",
                CommandType = CommandType.StoredProcedure
            };
            parameter.AddParam("@clientId", clientId, DbType.Int32);
            context.FillDataTable(connectionString, dt, parameter);
        }

        public List<AvailableFormDto> GetForms(string connectionString)
        {
            var list = new List<AvailableFormDto>();
            var dt = new DataTable();
            var parameter = new Parameter
            {
                CommandText = "ECSP_AvailableFormsGet",
                CommandType = CommandType.StoredProcedure
            };
            context.FillDataTable(connectionString, dt, parameter);

            foreach (DataRow row in dt.Rows)
            {
                list.Add(new AvailableFormDto
                {
                    FormId = row["FormId"] != DBNull.Value ? Convert.ToDecimal(row["FormId"]) : 0,
                    MenuText = Convert.ToString(row["MenuText"]) ?? string.Empty,
                    NavigationUrl = Convert.ToString(row["NavigationUrl"]) ?? string.Empty,
                    Controller = Convert.ToString(row["Controller"]) ?? string.Empty,
                    Action = Convert.ToString(row["Action"]) ?? string.Empty,
                    MenuType = Convert.ToString(row["MenuType"]) ?? "M",
                    IsApplicableClone = row["IsApplicableClone"] != DBNull.Value && Convert.ToBoolean(row["IsApplicableClone"]),
                });
            }
            return list;
        }

        public (bool IsInUse, string Reason) CheckFormInUse(decimal formId, string connectionString)
        {
            var dt = new DataTable();
            var parameter = new Parameter
            {
                CommandText = "ECSP_FormInUseCheck",
                CommandType = CommandType.StoredProcedure
            };
            parameter.AddParam("@formId", formId, DbType.Decimal);
            context.FillDataTable(connectionString, dt, parameter);

            if (dt.Rows.Count > 0)
            {
                bool inUse = dt.Rows[0]["IsInUse"] != DBNull.Value && Convert.ToBoolean(dt.Rows[0]["IsInUse"]);
                string reason = Convert.ToString(dt.Rows[0]["Reason"]) ?? string.Empty;
                return (inUse, reason);
            }
            return (false, string.Empty);
        }

        public decimal CloneForm(int clientId, decimal sourceFormId, string newFormName, string connectionString)
        {
            var dt = new DataTable();
            var parameter = new Parameter
            {
                CommandText = "ECSP_MenuLayoutCloneForm",
                CommandType = CommandType.StoredProcedure
            };
            parameter.AddParam("@clientId", clientId, DbType.Int32);
            parameter.AddParam("@sourceFormId", sourceFormId, DbType.Decimal);
            parameter.AddParam("@newFormName", newFormName, DbType.String);
            context.FillDataTable(connectionString, dt, parameter);

            if (dt.Rows.Count > 0 && dt.Rows[0]["NewFormId"] != DBNull.Value)
            {
                return Convert.ToDecimal(dt.Rows[0]["NewFormId"]);
            }
            return 0;
        }

        public void DeleteForm(decimal formId, string connectionString)
        {
            var dt = new DataTable();
            var parameter = new Parameter
            {
                CommandText = "ECSP_MenuLayoutDeleteForm",
                CommandType = CommandType.StoredProcedure
            };
            parameter.AddParam("@formId", formId, DbType.Decimal);
            context.FillDataTable(connectionString, dt, parameter);
        }
    }
}
