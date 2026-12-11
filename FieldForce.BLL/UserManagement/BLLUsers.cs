using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository;
using System.Net;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using FieldForceWeb.Repository.Services.UserManagement;
using FieldForceWeb.Model.Users;
using FieldForceWeb.Model.MenuMaster;
using FieldForceWeb.Repository.ServiceContracts.MenuMaster;
using FieldForceWeb.Repository.Services.MenuMaster;
using System.Data;
using FieldForceWeb.Model.ASPAPIController;
using System.Reflection;
using Microsoft.AspNetCore.Http;
using System.IO;
using Newtonsoft.Json;
using System.Text;
using System.Security.Cryptography;

namespace FieldForceWeb.BLL.Users
{
    public class BLLUsers
    {
        #region Private Member
        IRP_Users oRP_Users;
        IRP_MenuMaster oRP_MenuMaster;
        #endregion

        #region Constructor
        public BLLUsers()
        {
            oRP_Users = new RP_Users();
            oRP_MenuMaster = new RP_MenuMaster();
        }
        #endregion

        #region Public Methods
       
        public StatusCode Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                //if (!string.IsNullOrEmpty(parameterString))
                //{
                //    parameterString = string.Format("CM.RoleName  like '%{0}%'", parameterString);
                //}
                var dtUsers = oRP_Users.Search(parameterString, connectionString, sourceFormId);
                if (dtUsers != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtUsers;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "UsersDET404";
                    statusCode.Error.Message = "Users details not found.";
                    statusCode.Message = "Users details not found.";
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
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var Users = oRP_Users.GetById(uniqueId, connectionString);
                if (Users != null
                    && Users.UserId > 0)
                {
                    statusCode.Data = Users;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "Users404";
                    statusCode.Error.Message = "Users details not found.";
                    statusCode.Message = "Users details not found.";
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

        public StatusCode UsersInsertUpdate(FieldForceWeb.Model.Users.Users users, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            oRP_Users = new RP_Users(context);
            context.BeginTransaction(connectionString, IsolationLevel.Serializable);
            try
            {
                oRP_Users = new RP_Users(context);

               if (!string.IsNullOrEmpty(users.Photo) && users.Photo.StartsWith("data:image"))
                {
                    users.Photo = Helpers.UploadAttachment(users.Photo, users.PhotoAttachmentFileName, "UserPhotos", "", false, "");
                }
                else
                {
                    users.Photo = users.Photo;
                }

                users.UserId = oRP_Users.UsersInsertUpdate(users, entryUserMasterId, entryVersion, connectionString);

                try
                {
                    InsertRecordUserRegistration(users.CompanyMobileNo, users.UserId.ToString(), users.IsActive, Helpers.CustomerRegistrationId);
                }
                catch (Exception EX)
                {
                    ExceptionLog.WriteErrorLog(EX);
                }
                context.CommitTransaction();
                statusCode.Data = users.UserId;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Users save successfully";
            }
            catch (Exception ex)
            {
                context.RollbackTransaction();
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        private void InsertRecordUserRegistration(string registredMobileNo, string userId, bool isActive, string CustomerId)
        {
            try
            {
                userId = string.IsNullOrEmpty(userId) ? "0" : userId;
                AppRegistration appRegistration = new AppRegistration();
                appRegistration.RegistredMobileNo = registredMobileNo;
                appRegistration.UserId = Convert.ToInt64(userId);
                appRegistration.IsActive = isActive;
                appRegistration.CustomerId = CustomerId;
                string apiPath = @"http://ffms.ethicstechno.com:41422/api/values/AppUserRegistration";

                HttpResponseMessage response = new HttpResponseMessage();
                using (var client = new HttpClient())
                {
                    client.BaseAddress = new Uri(apiPath);
                    var content = new StringContent(JsonConvert.SerializeObject(appRegistration), Encoding.UTF8, "application/json");
                    Task.Run(async () => response = await PostAsync(client, "", content)).Wait();
                }

            }
            catch (Exception EX)
            {
                ExceptionLog.WriteErrorLog(EX);
            }
        }
        private static async Task<HttpResponseMessage> PostAsync(HttpClient client, string url, HttpContent content)
        {
            return await client.PostAsync(url, content).ConfigureAwait(false);
        }

        public StatusCode Delete(decimal uniqueId, decimal entryUserMasterId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            SqlDbConnection context = new SqlDbConnection();
            try
            {
                FieldForceWeb.Model.Users.Users users = new FieldForceWeb.Model.Users.Users();
                try
                {
                    users = oRP_Users.GetById(uniqueId, connectionString);
                }
                catch
                { }

                short returnValue = oRP_Users.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    try
                    {
                        InsertRecordUserRegistration(users.CompanyMobileNo, users.UserId.ToString(), false, Helpers.CustomerRegistrationId);
                    }
                    catch (Exception EX)
                    {
                        ExceptionLog.WriteErrorLog(EX);
                    }
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Users deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This Users does not exist so you can not delete this record.";
                    statusCode.Message = "This Users does not exist so you can not delete this record.";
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
