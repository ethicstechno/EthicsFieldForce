using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.ControlSettingMaster;
using FieldForceWeb.Repository.Services.ControlSettingMaster;
using System.Net;

namespace FieldForceWeb.BLL.ControlSettingMaster
{
    public class BLLControlSettingMaster
    {
        private readonly RP_ControlSettingMaster _repo = new();

        public StatusCode GetSettings(decimal formId, decimal userId, string pageName, decimal userRoleId, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var data = _repo.Get(formId, userId, pageName, userRoleId, connectionString);
                status.Code = (int)HttpStatusCode.OK;
                status.Data = data;
                status.Message = data.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Data = new List<ControlSettingItem>();
                status.Message = ex.Message;
            }
            return status;
        }

        public StatusCode SaveUserOverrides(List<ControlSettingUserRequest> items, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                _repo.SaveUserOverrides(items, connectionString);
                status.Code = (int)HttpStatusCode.OK;
                status.Message = "Control settings saved successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
            }
            return status;
        }

        public StatusCode SaveRoleOverrides(List<ControlSettingRoleRequest> items, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                _repo.SaveRoleOverrides(items, connectionString);
                status.Code = (int)HttpStatusCode.OK;
                status.Message = "Role control settings saved successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
            }
            return status;
        }

        public StatusCode SaveMasterField(ControlSettingItem item, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var id = _repo.SaveMasterField(item, connectionString);
                status.Code = (int)HttpStatusCode.OK;
                status.Data = id;
                status.Message = "Field setting saved successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
            }
            return status;
        }

        public StatusCode SaveClientOrUdf(ControlSettingClientRequest req, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                var result = _repo.SaveClientOrUdf(req, connectionString);
                status.Code = (int)HttpStatusCode.OK;
                status.Data = result;
                status.Message = req.IsUserDefinedField
                    ? "Custom UDF field saved successfully."
                    : "Client control setting saved successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
            }
            return status;
        }

        public StatusCode DeleteClientOrUdf(decimal id, decimal formId, decimal controlSettingMasterId, decimal userId, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                _repo.DeleteClientOrUdf(id, formId, controlSettingMasterId, userId, connectionString);
                status.Code = (int)HttpStatusCode.OK;
                status.Message = id == 0 && formId > 0
                    ? "Default control settings restored successfully."
                    : "Client / UDF setting deleted successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
            }
            return status;
        }

        public StatusCode DeleteUserOverride(decimal id, decimal userId, string connectionString, decimal formId = 0)
        {
            var status = new StatusCode();
            try
            {
                _repo.DeleteUserOverride(id, userId, connectionString, formId);
                status.Code = (int)HttpStatusCode.OK;
                status.Message = id == 0 && formId > 0
                    ? "Default column settings restored successfully."
                    : "User override deleted successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
            }
            return status;
        }

        public StatusCode SaveHeaderUdf(HeaderUdfSaveRequest req, string connectionString)
        {
            var status = new StatusCode();
            try
            {
                _repo.SaveHeaderUdf(req, connectionString);
                status.Code = (int)HttpStatusCode.OK;
                status.Message = "UDF values saved successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                status.Code = (int)HttpStatusCode.InternalServerError;
                status.Message = ex.Message;
            }
            return status;
        }

        public Dictionary<string, object?>? GetHeaderUdf(string tableName, string keyColumnName, decimal keyId, string connectionString)
        {
            try
            {
                return _repo.GetHeaderUdf(tableName, keyColumnName, keyId, connectionString);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return null;
            }
        }
    }
}
