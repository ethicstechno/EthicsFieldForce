using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Customer;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Customer;
using FieldForceWeb.Repository.Services.Customer;
using System.Data;
using System.Net;
using static FieldForceWeb.Helper.Security;
using System.Web;
using WriteUP.Model.Master;
using WriteUP.Repository.Services.Master;
using WriteUP.Repository.ServiceContracts.Master;
using FieldForceWeb.Repository.Services.UserManagement;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using FieldForceWeb.Model.Login;

namespace FieldForceWeb.BLL.Customer
{
    public class BLLCatalogue
    {
        #region Private Member
        IRP_Catalogue rp_Customer;        
        private readonly string connectionString = Helpers.ConnectionString;
        IRP_TemplateMaster rp_TemplateMaster;
        IRP_Users rp_Users;
        #endregion

        #region Constructor
        public BLLCatalogue()
        {
            rp_Customer = new RP_Catalogue();
            rp_TemplateMaster = new RP_TemplateMaster();
            rp_Users = new RP_Users();
        }
        #endregion

        #region Public Method
        public StatusCode CustomerRegister(CatalogueRegisterModel model, decimal entryUserMasterId)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                string connectionString = Helpers.ConnectionString;

                decimal userId = rp_Customer.CustomerRegister(model, entryUserMasterId, connectionString);

                if (userId > 0)
                {
                   
                    statusCode.Status_cd = "1";
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Customer register successfully";
                }
                else
                {
                    statusCode.Data = null;
                    statusCode.Status_cd = "0";
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Message = MessageResources.DataNotFound;
                }

                return statusCode;
            }
            catch (Exception ex)
            {
                statusCode.Data = null;
                statusCode.Status_cd = "0";
                statusCode.Code = (int)HttpStatusCode.NotFound;
                statusCode.Message = ex.Message.ToString();
                return statusCode;
            }
        }

        public StatusCode CustomerLogin(string userName, string password)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                string connectionString = Helpers.ConnectionString;

                DataTable dtUser = rp_Customer.CustomerLogin(userName, password, connectionString);

                if (dtUser != null && dtUser.Rows.Count > 0)
                {
                    CustomerLoginResponseModel User = Helpers.ConvertToSingleModel<CustomerLoginResponseModel>(dtUser);

                    statusCode.Data = User;
                    statusCode.Status_cd = "1";
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Customer Login successfully";
                }
                else
                {
                    statusCode.Data = null;
                    statusCode.Status_cd = "0";
                    statusCode.Code = (int)HttpStatusCode.Unauthorized; // Use 401 for auth failure
                    statusCode.Message = "Wrong Email or Password.";
                }

                return statusCode;
            }
            catch (Exception ex)
            {
                statusCode.Data = null;
                statusCode.Status_cd = "0";
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = "An error occurred: " + ex.Message;
                return statusCode;
            }
        }
        #endregion

        public StatusCode ForgotPassword(ForgotpasswordModel model, decimal entryUserMasterId)
        {
            SqlDbConnection dbConnection = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            dbConnection.BeginTransaction(connectionString, IsolationLevel.Serializable);
           
            try
            {
                rp_Customer = new RP_Catalogue(dbConnection);
                decimal userID = rp_Customer.ChangePassword(model, entryUserMasterId, connectionString);
                dbConnection.CommitTransaction();
                statusCode.Code = (int)HttpStatusCode.OK;

                if (model.Password == model.ConfirmPassword)
                {
                    statusCode.Message = "Password update successfully";
                }
                else
                {
                    statusCode.Message = "Password and Confirm Password do not match.";
                }

            }
            catch (Exception e)
            {
                dbConnection.RollbackTransaction();
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Data = 0;
                statusCode.Error.GetExceptionError(e.Message);
            }

            return statusCode;
        }

        public StatusCode VersionInfo(string currentVersion, int appType)
        {
            try
            {
                StatusCode statusCode = new StatusCode();
                List<VersionDetails> dtUserDetails = rp_Customer.VersionInfo(currentVersion, appType, connectionString);
                if (dtUserDetails != null)
                {
                    statusCode.Data = dtUserDetails;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Error_cd = "USRDET404";
                    statusCode.Error.Error_msg = "Version details not found.";
                }
                return statusCode;
            }
            catch (Exception)
            {
                throw;
            }
        }

        public StatusCode SendResetLink(ChangepasswordModel model, string domainName)
        {
            StatusCode statusCode = new StatusCode();           
            try
            {
                List<ChangepasswordModel> duplicatefound = rp_Customer.VerifyEmail(model.EmailId, connectionString);
                if (duplicatefound == null || duplicatefound.Count == 0)
                {
                    statusCode.Code = (int)HttpStatusCode.BadRequest;
                    statusCode.Message = "Email ID not registered.";
                    return statusCode;
                }

                string userNameSet = "";
                if (duplicatefound != null && duplicatefound.Count > 0)
                {
                    if (duplicatefound[0].FirstName != null && duplicatefound[0].FirstName.Trim() != "")
                    {
                        if (duplicatefound[0].LastName != null && duplicatefound[0].LastName.Trim() != "")
                        {
                            userNameSet = duplicatefound[0].FirstName + " " + duplicatefound[0].LastName;
                        }
                        else
                        {
                            userNameSet = duplicatefound[0].FirstName;
                        }
                    }
                    else if (duplicatefound[0].LastName != null && duplicatefound[0].LastName.Trim() != "")
                    {
                        userNameSet = duplicatefound[0].LastName;
                    }                   
                }

                string encryptedEmail = WriteUpEncryption.EncryptString(Helpers.SecretKey, model.EmailId);
                string resetLink = $"{domainName}resetPasswordata?uid={HttpUtility.UrlEncode(encryptedEmail)}";

                List<TemplateMaster> objTemplate = rp_TemplateMaster.TemplateGet(
                  OTPType.Email.ToString().ToLower(),
                  TemplateKey.ChangePassword.ToString(),
                   connectionString
                  );


                string subject = "Reset Your Password";
                string body = $@"
			           <p>Hello</p>
			            <p>We received a request to reset your password.</p>
			    <p><a href='{resetLink}' style='background:#2563eb;color:#fff;padding:10px 15px;text-decoration:none;border-radius:5px;'>Reset Password</a></p>
			    <p>If you did not request this, please ignore this email.</p>
			    <br/><p>Thanks,<br/>Support Team</p>
		         ";
                
                if (objTemplate != null && objTemplate.Count > 0)
                {
                    subject = string.IsNullOrEmpty(objTemplate[0].Mailsubject) ? subject : objTemplate[0].Mailsubject;
                    body = objTemplate[0].TemplateBody;
                    body = body.Replace("{ResetPwdLink}", resetLink);

                    if (userNameSet != "")
                    {                        
                        body = body.Replace("{UserName}", userNameSet);
                        body = body.Replace("{LoginPageURL}", domainName);
                        body = body.Replace("{Logo}", domainName + "/icon/logo.png");
                    }
                    else
                    {
                        body = body.Replace("{UserName}", "Dear User");
                    }
                }

                
                Helpers.SendEmail(
                    ToEmailId: model.EmailId,
                    FromEmailId: Helpers.FromAddress,
                    "",
                    CCEmailId: Helpers.CCEmailAddress,
                    BCCEmailId: Helpers.BCCEmailAddress,
                    MailBody: body,
                    MailSubject: subject,
                    fileName: null
                );

                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Reset password link has been sent to your email.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return statusCode;
        }

    }
}
