using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.Common;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Common
{
    public class RP_APILoginDetails : IRP_APILoginDetails
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_APILoginDetails()
        {
            context = new SqlDbConnection();
        }

        public RP_APILoginDetails(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method

        public decimal APILoginDetailsInsert(APILoginDetails objAPILoginDetails, string entryversion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAPILoginDetailsInsert";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@tokenValue", objAPILoginDetails.TokenValue);
                parameter.AddParam("@aPIName", objAPILoginDetails.APIName);
                parameter.AddParam("@requestedValue", objAPILoginDetails.RequestedValue);
                parameter.AddParam("@sourceCalled", connectionString);
                parameter.AddParam("@entryVersion", entryversion);
                parameter.AddParam("@pReturnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    return Convert.ToDecimal(arrayList[0].ToString());
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
            return 0;
        }

        public decimal APILoginDetailsExpiryCheck(APILoginDetails objAPILoginDetails, int idleTimeInMinute, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAPILoginDetailsExpiryCheck";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@tokenValue", objAPILoginDetails.TokenValue);
                parameter.AddParam("@idleTimeInMinute", idleTimeInMinute);
                parameter.AddParam("@pReturnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    return Convert.ToDecimal(arrayList[0].ToString());
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
            return 0;
        }

        public UserFormWiseDefaultSetting UserFormWiseDefaultSettings(UserFormWisePayLoad userFormWisePayLoad, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                DataTable dtUserFormWiseSettings = new DataTable();
                parameter.CommandText = "spUserFormWiseDefaultSettings_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", userFormWisePayLoad.UserId);
                parameter.AddParam("@pFormId", userFormWisePayLoad.FormId);
                parameter.AddParam("@pCompanyMasterId", userFormWisePayLoad.CompanyMasterId);
                parameter.AddParam("@pParameterString", userFormWisePayLoad.ParameterString);
                context.FillDataTable(connectionString, dtUserFormWiseSettings, parameter);
                return dtUserFormWiseSettings.ConvertToModel<UserFormWiseDefaultSetting>();

            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
            return new UserFormWiseDefaultSetting();
        }

        #endregion

    }
}
