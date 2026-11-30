using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Login;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Login;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using FieldForceWeb.Repository.Services.Login;
using FieldForceWeb.Repository.Services.UserManagement;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using WriteUP.Model.Master;
using WriteUP.Repository.ServiceContracts.Master;
using WriteUP.Repository.Services.Master;
using static FieldForceWeb.Helper.Security;

namespace FieldForceWeb.BLL.Login
{
    public class BLLLogin
    {
        #region Private Member
        IRP_Login rp_Login;
		IRP_Users rp_Users;		
		private readonly string connectionString = Helpers.ConnectionString;
		BLLCommonAttribute bLLCommonAttribute = new BLLCommonAttribute();
		IRP_TemplateMaster rp_TemplateMaster;
		#endregion

		#region Constructor
		public BLLLogin()
        {
            rp_Login = new RP_Login();
			rp_TemplateMaster = new RP_TemplateMaster();
			rp_Users = new RP_Users();
		}
        public BLLLogin(SqlDbConnection context)
        {
            rp_Login = new RP_Login(context);
			rp_TemplateMaster = new RP_TemplateMaster(context);
		}
        #endregion

        #region Public Method
        public StatusCode UserLogin(string userName, string password)
        {
            StatusCode statusCode = new StatusCode();
			try
			{
				string connectionString = Helpers.ConnectionString;

				DataTable dtUser = rp_Login.UserLogin(userName, password, connectionString);

				if (dtUser != null && dtUser.Rows.Count > 0)
				{
					if (dtUser.Columns.Contains("RoleId"))
					{
						if (dtUser.Rows[0]["RoleId"].ToString() == "0")
						{
							statusCode.Data = null;
							statusCode.Status_cd = "0";
							statusCode.Code = (int)HttpStatusCode.NotFound;
							statusCode.Message = MessageResources.DataNotFound;
						}
						else
						{
							LoginResponseModel User = Helpers.ConvertToSingleModel<LoginResponseModel>(dtUser);
							string decPassword = "";
							try
							{
								if (User.UserPhoto == null || User.UserPhoto == "")
								{
									User.UserPhoto = "UserPhotos/NoUser96.png";
								}

								User.grant_type = Helpers.grant_type;
								User.refresh_token = Helpers.refresh_token;
								User.client_id = Helpers.client_id;
								User.client_secret = Helpers.client_secret;
								statusCode.Data = User;
								statusCode.Status_cd = "1";
								statusCode.Code = (int)HttpStatusCode.OK;
								statusCode.Message = MessageResources.DataFound;

								//if (Session["RoleId"].ToString() == "1" || Session["RoleId"].ToString() == "2")//This is super admin access
								//{
								//    Response.Redirect("Dashboard.aspx");
								//}
								//else
								//{
								//    Response.Redirect("Dashboard.aspx"); //Home.aspx
								//}                                   

							}
							catch
							{ }
						}
					}
					else
					{
						statusCode.Data = null;
						statusCode.Status_cd = "0";
						statusCode.Code = (int)HttpStatusCode.NotFound;
						statusCode.Message = MessageResources.DataNotFound;
					}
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
				if (ex.Message.ToString() == "You are not authorized to access the web application.")
				{
					statusCode.Code = (int)HttpStatusCode.Unauthorized;
				}
				else
				{
					statusCode.Code = (int)HttpStatusCode.NotFound;
				}
				statusCode.Message = ex.Message.ToString();
			}
            return statusCode;
        }

		public StatusCode ForgotPassword(LoginResponseModel userMaster)
		{
			SqlDbConnection dbConnection = new SqlDbConnection();
			StatusCode statusCode = new StatusCode();
			try
			{
				string originurl = userMaster.OriginUrl;
				var duplicatefound = rp_Login.UserVerify(userMaster.CompanyEmailId, connectionString);
				if (duplicatefound == null && duplicatefound.Count == 0)
				{
					statusCode.Code = (int)HttpStatusCode.BadRequest;
					statusCode.Error.GetNormalError(statusCode.Code.ToString(), "Email Id / Mobile No does not exists.");
					return statusCode;
				}

				if (duplicatefound != null && duplicatefound.Count > 0)
				{
					userMaster.UserID = (duplicatefound[0].UserId).ToDecimal();
					statusCode.Code = (int)HttpStatusCode.OK;
					statusCode.Data = duplicatefound;
					try
					{

						string uId = WriteUpEncryption.EncryptString(Helpers.SecretKey, userMaster.UserID.ToString());

						// WriteUpCryptography.Encrypt(userMaster.UserMasterId.ToString(), Helpers.SecretKey, true); //reference to encrypation
						string linkUrl = userMaster.OriginUrl + "/forgot-password?t=" + HttpUtility.UrlEncode(uId);
						string tagLink = "<label> <a id=\"lnkForgotPassword\" href=\"" + linkUrl + "\"> Click to Change password </a> </label>";
						string message = "Change Pasword Link : " + tagLink;

						string mailSubject = "Ethics Field Force Change Password";
						
						List<TemplateMaster> objTemplate = rp_TemplateMaster.TemplateGet(OTPType.Email.ToString(), TemplateKey.ForgotPassword.ToString(), connectionString);
						LoginResponseModel objUser = new LoginResponseModel();
						if (objTemplate != null && objTemplate.Count > 0)
						{
							mailSubject = (string.IsNullOrEmpty(objTemplate[0].Mailsubject) ? "" : objTemplate[0].Mailsubject.ToString());
							message = objTemplate[0].TemplateBody.ToString();
							message = message.Replace("{ResetPwdLink}", linkUrl);
							var result = rp_Users.GetById(userMaster.UserID, connectionString);
							if (result != null)
							{								
								message = message.Replace("{UserName}", (result.FirstName + (string.IsNullOrEmpty(result.LastName.ToString()) ? "" : " " + result.LastName)).ToString());
								message = message.Replace("{LoginPageURL}", userMaster.OriginUrl.ToString());
								message = message.Replace("{Logo}", (userMaster.OriginUrl + "/icon/logo.png").ToString());
							}
							else
							{
								message = message.Replace("{UserName}", "Dear");
							}
						}
						string emmlId = duplicatefound[0].CompanyEmailId;						
                        BLLCommonAttribute.SendEmail(emmlId, string.Empty, string.Empty, string.Empty, string.Empty, message, mailSubject, null, duplicatefound[0], originurl);
					}
					catch (Exception ex)
					{
						statusCode.Code = (int)HttpStatusCode.InternalServerError;
						statusCode.Data = 0;
						statusCode.Error.GetExceptionError(ex.Message);
					}
				}
				else
				{
					statusCode.Code = (int)HttpStatusCode.NotFound;
					statusCode.Message = "Email Id does not exist";
					return statusCode;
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
		public StatusCode ChangePassword(LoginResponseModel userMaster)
		{
			SqlDbConnection dbConnection = new SqlDbConnection();
			StatusCode statusCode = new StatusCode();
			dbConnection.BeginTransaction(connectionString, IsolationLevel.Serializable);
			try
			{
				rp_Login = new RP_Login(dbConnection);
				decimal userID = rp_Login.ChangePassword(userMaster, connectionString);
				dbConnection.CommitTransaction();
				statusCode.Code = (int)HttpStatusCode.OK;
				statusCode.Message = "Password update successfully";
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
		#endregion
	}
}
