using FieldForceWeb.Helper;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Model.UserManagement;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.UserManagement
{
    public class RP_UserRole : IRP_UserRole
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_UserRole()
        {
            context = new SqlDbConnection();
        }
        public RP_UserRole(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<UserRole> Search(string parameterString, string connectionString)
        {
            try
            {
                DataTable dtUserRoleSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spRoleMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pRoleID", 0);
                parameter.AddParam("@pIsActive", -1);
                context.FillDataTable(connectionString, dtUserRoleSearch, parameter);
                return dtUserRoleSearch.ConvertToList<UserRole>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public UserRole GetById(decimal roleId, string connectionString)
        {
            try
            {
                DataTable dtUserRole = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spRoleMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pRoleID", roleId);
                parameter.AddParam("@pIsActive", -1);
                context.FillDataTable(connectionString, dtUserRole, parameter);
                return dtUserRole.ConvertToModel<UserRole>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal UserRoleInsertUpdate(UserRoleInsertUpdate userRole, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (userRole.RoleId == 0)
                {
                    parameter.CommandText = "spRoleMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spRoleMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pRoleID", userRole.RoleId, DbType.Decimal);
                parameter.AddParam("@pRoleName", userRole.RoleName);
                parameter.AddParam("@pIsActive", userRole.IsActive);

                if (userRole.RoleId == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }

                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                //if (arrayList != null && arrayList.Count > 0)
                //{
                //    userRole.RoleId = Convert.ToDecimal(arrayList[0]);
                //}
                return userRole.RoleId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal roleId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spRoleMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pRoleID", roleId, DbType.Decimal);
                parameter.AddParam("@pDeleteBy", entryUserMasterId, DbType.Decimal);
                //parameter.AddParam("@returnValue", 0, DbType.Int16, ParameterDirection.Output);                
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                //if (arrayList != null && arrayList.Count > 0)
                //{
                //    returnValue = Convert.ToInt16(arrayList[0]);
                //}
                context.CommitTransaction();
                return returnValue;
            }
            catch (Exception)
            {
                context.RollbackTransaction();
                throw;
            }
        }

        public bool DeleteAllUserRoleDetails(decimal userRoleId, string connectionString)
        {
            bool returnValue = false;
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserRoleDetailsDelete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@userRoleId", userRoleId, DbType.Decimal);
                parameter.AddParam("@pReturnValue", 0, DbType.Boolean, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    returnValue = Convert.ToBoolean(arrayList[0]);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                returnValue = false;
                throw;
            }
            return returnValue;
        }
        public decimal InsertUpdate(UserRoleDetails userRole, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserRoleDetailsInsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@userRoleDetailsId", userRole.UserRoleDetailsId, DbType.Decimal);
                parameter.AddParam("@userRoleId", userRole.UserRoleId, DbType.Decimal);
                parameter.AddParam("@formId", userRole.FormId, DbType.Decimal);
                parameter.AddParam("@allowRights", userRole.AllowRights, DbType.Boolean);
                parameter.AddParam("@allowAdd", userRole.AllowAdd, DbType.Boolean);
                parameter.AddParam("@allowEdit", userRole.AllowEdit, DbType.Boolean);
                parameter.AddParam("@allowDelete", userRole.AllowDelete, DbType.Boolean);
                parameter.AddParam("@allowView", userRole.AllowView, DbType.Boolean);
                parameter.AddParam("@menuType", userRole.MenuType, DbType.Boolean);
                parameter.AddParam("@allowPrint", userRole.AllowPrint, DbType.Boolean);
                parameter.AddParam("@pReturnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    userRole.UserRoleDetailsId = Convert.ToDecimal(arrayList[0]);
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
            return userRole.UserRoleDetailsId;
        }
        #endregion
    }
}
