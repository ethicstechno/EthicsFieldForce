using FieldForceWeb.Helper;
using FieldForceWeb.Model.Customer;
using FieldForceWeb.Repository.ServiceContracts.Customer;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Customer
{
    public class RP_Catalogue : IRP_Catalogue
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Catalogue()
        {
            context = new SqlDbConnection();
        }

        public RP_Catalogue(SqlDbConnection _context)
        {
            context = _context;
        }

        public decimal ChangePassword(ForgotpasswordModel model, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCustomer_UpdatePassword";
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pEmailId", model.EmailId);
                parameter.AddParam("@pPassword", model.Password);
                parameter.AddParam("@pConfirmPassword", model.ConfirmPassword);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
            return entryUserMasterId;
        }

        public DataTable CustomerLogin(string userName, string password, string connectionString)
        {
            try
            {
                DataTable dtUser = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCustomer_Login";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pEmailId", userName);
                parameter.AddParam("@pPassword", password);
                context.FillDataTable(connectionString, dtUser, parameter);
                return dtUser;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
        }

        public decimal CustomerRegister(CatalogueRegisterModel model, decimal entryUserMasterId, string connectionString)
        {
             try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCustomer_Register";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserRegistrationId", model.UserRegistrationId);
                parameter.AddParam("@pFirstName", model.FirstName);
                parameter.AddParam("@pLastName", model.LastName);
                parameter.AddParam("@pPassword", model.Password);
                parameter.AddParam("@pMobileNo", model.MobileNo);
                parameter.AddParam("@pEmailId", model.EmailId);
                parameter.AddParam("@pType", model.Type);
                parameter.AddParam("@pStatus", model.Status);
                parameter.AddParam("@pEntryUserMasterId", entryUserMasterId, DbType.Decimal);
                parameter.AddParam("@pReturnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    model.UserRegistrationId = Convert.ToInt64(arrayList[0]);
                }
                return model.UserRegistrationId;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
        }

        public List<VersionDetails> VersionInfo(string currentVersion, int appType, string connectionString)
        {
            try
            {
                DataTable dtUserMasterSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spApp_VersionInfo";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCurrentVersion", currentVersion);
                parameter.AddParam("@pAppType", appType);
                context.FillDataTable(connectionString, dtUserMasterSearch, parameter);
                return dtUserMasterSearch.ConvertToList<VersionDetails>();
            }
            catch (Exception)
            {
                throw;
            }
        }

        public List<ChangepasswordModel> VerifyEmail(string emailId, string connectionString)
        {
            try
            {
                DataTable dtUser = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCustomer_VerifyByEmail";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pEmailId", emailId);
                context.FillDataTable(connectionString, dtUser, parameter);
                return dtUser.ConvertToList<ChangepasswordModel>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
        }
        #endregion

    }
}
