using FieldForceWeb.Helper;
using FieldForceWeb.Repository.ServiceContracts.MenuMaster;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.MenuMaster;
using FieldForceWeb.Model.UserManagement;

namespace FieldForceWeb.Repository.Services.MenuMaster
{
    public class RP_MenuMaster : IRP_MenuMaster
    {
        private readonly SqlDbConnection context;
        public RP_MenuMaster()
        {
            context = new SqlDbConnection();
        }
        public RP_MenuMaster(SqlDbConnection _context)
        {
            context = _context;
        }
        public List<FieldForceWeb.Model.MenuMaster.MenuMaster> Get(decimal userRoleId, string connectionString, Int16 isAppReportFlag)
        {
            try
            {
                DataTable dtMenuMaster = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMenuMasterGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@userRoleId", userRoleId, DbType.Decimal);
                parameter.AddParam("@isAppReport", isAppReportFlag, DbType.Int16);
                context.FillDataTable(connectionString, dtMenuMaster, parameter);
                return dtMenuMaster.ConvertToList<FieldForceWeb.Model.MenuMaster.MenuMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<FieldForceWeb.Model.MenuMaster.MenuMaster>();
        }

        public List<UserRoleDetails> GetByUserRight(decimal userRoleId, string connectionString, Int16 isAppReportFlag)
        {
            try
            {
                DataTable dtMenuMaster = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMenuMasterUserRoleGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@userRoleId", userRoleId, DbType.Decimal);
                parameter.AddParam("@isAppReport", isAppReportFlag, DbType.Int16);
                context.FillDataTable(connectionString, dtMenuMaster, parameter);
                return dtMenuMaster.ConvertToList<UserRoleDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<UserRoleDetails>();
        }
    }
}
