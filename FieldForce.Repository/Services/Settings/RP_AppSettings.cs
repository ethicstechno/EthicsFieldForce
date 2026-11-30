using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Settings;
using FieldForceWeb.Repository.ServiceContracts.Settings;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Settings
{
    public class RP_AppSettings : IRP_AppSettings
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_AppSettings()
        {
            context = new SqlDbConnection();
        }
        public RP_AppSettings(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<AppSettings> Search(string parameterString, string connectionString)
        {
            try
            {
                DataTable dtAppSettings = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAppSettings_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pSettingId", 0);
                context.FillDataTable(connectionString, dtAppSettings, parameter);
                return dtAppSettings.ConvertToList<AppSettings>();
            }
            catch (Exception ex)
            {
                throw;
            }
        }

        public AppSettings GetById(decimal uniqueId, string connectionString)
        {
            try
            {
                DataTable dtAppSetting = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAppSettings_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pSettingId", uniqueId);
                context.FillDataTable(connectionString, dtAppSetting, parameter);
                return dtAppSetting.ConvertToModel<AppSettings>();
            }
            catch (Exception ex)
            {
                throw;
            }
        }

        public decimal AppSettingsInsertUpdate(AppSettings appSetting, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {                
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAppSettings_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pSettingId", appSetting.SettingId, DbType.Decimal);
                parameter.AddParam("@pAppName", appSetting.Name);
                parameter.AddParam("@pAddress", appSetting.Address);
                parameter.AddParam("@pContactEmail", appSetting.ContactEmail);
                parameter.AddParam("@pContactNo", appSetting.ContactNo);
                parameter.AddParam("@pGSTNo", appSetting.GSTNo);
                parameter.AddParam("@pColorLogo", appSetting.ColorLogo);
                parameter.AddParam("@pWhiteLogo", appSetting.WhiteLogo);
                parameter.AddParam("@pFeviconIcon", appSetting.FeviconIcon);
                parameter.AddParam("@pLocationUpdateInterval", appSetting.LocationUpdateInterval,DbType.Byte);
                parameter.AddParam("@pTripLocationUpdateInterval", appSetting.TripLocationUpdateInterval, DbType.Byte);
                parameter.AddParam("@pExpenseBackDateDifference", appSetting.ExpenseBackDateDifference, DbType.Byte);
                parameter.AddParam("@pIsActive", appSetting.IsActive);
                parameter.AddParam("@pUserId", appSetting.UserId, DbType.Decimal);
                parameter.AddParam("@pAboutUs", appSetting.AboutUs);
                parameter.AddParam("@pTermsAndConditions", appSetting.TermsAndConditions);
                parameter.AddParam("@pPrivacyPolicy", appSetting.PrivacyPolicy);
                parameter.AddParam("@pAutoPunchOutFlag", appSetting.AutoPunchOutFlag);
                parameter.AddParam("@pAutoPunchOutTime", appSetting.AutoPunchOutTime);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    appSetting.SettingId = Convert.ToInt64(arrayList[0]);
                }
                return appSetting.SettingId;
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
                parameter.CommandText = "spAppSettings_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pSettingId", uniqueId, DbType.Decimal);
                parameter.AddParam("@pDeleteBy", entryUserMasterId, DbType.Decimal);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                context.CommitTransaction();
                return returnValue;
            }
            catch (Exception ex)
            {
                context.RollbackTransaction();
                throw;
            }
        }       
        #endregion
    }
}
