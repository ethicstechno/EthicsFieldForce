using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Settings;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.ProjectMaster;
using FieldForceWeb.Repository.ServiceContracts.Settings;
using FieldForceWeb.Repository.Services.ProjectMaster;
using FieldForceWeb.Repository.Services.Settings;
using Microsoft.AspNetCore.Hosting.Server;
using System.Net;

namespace FieldForceWeb.BLL.Settings
{
    public class BLLAppSettings
    {
        #region Private Member
        IRP_AppSettings oRP_AppSettings;
        #endregion

        #region Constructor
        public BLLAppSettings()
        {
            oRP_AppSettings = new RP_AppSettings();
        }
        #endregion

        #region Public Methods
        public StatusCode Search(string parameterString, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var appSettings = oRP_AppSettings.Search(parameterString, connectionString);
                if (appSettings != null && appSettings.Count > 0)
                {
                    statusCode.Data = appSettings;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "APPSETTING404";
                    statusCode.Error.Message = "No app settings found.";
                    statusCode.Message = "No app settings found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Message = ex.Message;
            }
            return statusCode;
        }

        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var appSetting = oRP_AppSettings.GetById(uniqueId, connectionString);
                if (appSetting != null)
                {
                    statusCode.Data = appSetting;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "APPSETTING404";
                    statusCode.Error.Message = "App setting not found.";
                    statusCode.Message = "App setting not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Message = ex.Message;
            }
            return statusCode;
        }

        public StatusCode AppSettingsInsertUpdate(AppSettings appSetting, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_AppSettings = new RP_AppSettings(context);
                var dtAppSettings = oRP_AppSettings.Search("", connectionString);
                int count = 0;
                if (dtAppSettings != null)
                {
                    count = dtAppSettings.Where(x => x.Name.ToUpper().Trim() == appSetting.Name.ToUpper().Trim()
                                                     && x.SettingId != appSetting.SettingId).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "APPSETTINGS001";
                        statusCode.Error.Message = "The AppName is already exist.";
                        statusCode.Message = "The AppName is already exist.";
                        return statusCode;
                    }
                }

                appSetting.SettingId = oRP_AppSettings.AppSettingsInsertUpdate(appSetting, entryUserMasterId, entryVersion, connectionString);
                statusCode.Data = appSetting.SettingId;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "App Setting saved successfully.";
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        public StatusCode Delete(decimal uniqueId, decimal entryUserMasterId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            SqlDbConnection context = new SqlDbConnection();
            try
            {
                short result = oRP_AppSettings.Delete(uniqueId, entryUserMasterId, connectionString);
                if (result == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "App setting deleted successfully.";
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "APPSETTING404";
                    statusCode.Error.Message = "App setting not found.";
                    statusCode.Message = "App setting not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        #endregion
    }
}
