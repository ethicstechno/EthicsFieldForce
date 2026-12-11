using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Model.UserManagement;
using FieldForceWeb.Model.Users;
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
    public class RP_Users : IRP_Users
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_Users()
        {
            context = new SqlDbConnection();
        }
        public RP_Users(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<Users> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtUsersSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsers_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtUsersSearch, parameter);
                return dtUsersSearch.ConvertToList<Users>();
            }
            catch (Exception)
            {
                throw;
            }
        }

        public Users GetById(decimal uniqueId, string connectionString)
        {
            try
            {
                DataTable dtUsers = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsers_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", uniqueId);
                parameter.AddParam("@pIsActive", -1);
                context.FillDataTable(connectionString, dtUsers, parameter);
                return dtUsers.ConvertToModel<Users>();
            }
            catch (Exception)
            {
                throw;
            }
        }

        public decimal UsersInsertUpdate(Users userdetails, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (userdetails.UserId == 0)
                {
                    parameter.CommandText = "dbo.spUsers_Add";
                }
                else
                {
                    parameter.CommandText = "dbo.spUsers_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pUserId", userdetails.UserId);
                parameter.AddParam("@pRoleId", userdetails.RoleId);
                parameter.AddParam("@pPhoto", userdetails.Photo);
                parameter.AddParam("@pFirstName", userdetails.FirstName);
                parameter.AddParam("@pMiddleName", userdetails.MiddleName);
                parameter.AddParam("@pLastName", userdetails.LastName);
                parameter.AddParam("@pCountryId", userdetails.CountryId);
                parameter.AddParam("@pStateId", userdetails.StateId);
                parameter.AddParam("@pZoneId", userdetails.ZoneId);
                parameter.AddParam("@pCityId", userdetails.CityId);
                parameter.AddParam("@pPinCode", userdetails.PinCode);
                parameter.AddParam("@pAddress", userdetails.Address);
                parameter.AddParam("@pPersonalEmailId", userdetails.PersonalEmailId);
                parameter.AddParam("@pPersonalMobileNo", userdetails.PersonalMobileNo);
                parameter.AddParam("@pCompanyEmailId", userdetails.CompanyEmailId);
                parameter.AddParam("@pCompanyMobileNo", userdetails.CompanyMobileNo);
                parameter.AddParam("@pEmployeeId", (userdetails.EmployeeId == null ? "0" : userdetails.EmployeeId.ToString()));
                parameter.AddParam("@pERPEmployeeId", userdetails.ERPEmployeeId);
                parameter.AddParam("@pDepartmentId", userdetails.DepartmentId);
                parameter.AddParam("@pDesignationId", userdetails.DesignationId);
                parameter.AddParam("@pReportingToId", userdetails.ReportingToId);
                parameter.AddParam("@pUserCategoryGradeId", userdetails.UserCategoryGradeId);
                parameter.AddParam("@pExpenseAuthorizeBy", userdetails.ExpenseAuthorizeBy);
                parameter.AddParam("@pExpenseAuthorizeDesignationId", userdetails.ExpenseAuthorizeDesignationId);
                parameter.AddParam("@pPassword", userdetails.Password);
                parameter.AddParam("@pIsActive", userdetails.IsActive);
                parameter.AddParam("@pIMEINumber", userdetails.IMEINumber);
               
                parameter.AddParam("@pHQCityId", userdetails.HQCityId);
                parameter.AddParam("@pHQLatitude", userdetails.HQLatitude);
                parameter.AddParam("@pHQLongitude", userdetails.HQLongitude);
                parameter.AddParam("@pWebAppUIType", userdetails.WebAppUIType);
                parameter.AddParam("@pEnableWebLogin", userdetails.EnableWebLogin);

                if (userdetails.UserId == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", userdetails.SourceFormId > 0 ? userdetails.SourceFormId : 11, DbType.Int64);


                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    userdetails.UserId = Convert.ToDecimal(arrayList[0]);
                }
                return userdetails.UserId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal uniqueId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spUsers_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", uniqueId, DbType.Decimal);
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
        #endregion
    }
}
