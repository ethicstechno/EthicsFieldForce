using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.CatalogueDetails;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Customer;
using FieldForceWeb.BLL.Login;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Customer;
using FieldForceWeb.Model.Login;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Net;
using static FieldForceWeb.Helper.Security;
namespace FieldForceWeb.API.Controllers.Customer
{
    public class UserRegistrationController : BaseController
    {
        #region Private Variable
        BLLCatalogue bLLCustomer;
        #endregion

        #region Constructor
        public UserRegistrationController()
        {
            bLLCustomer = new BLLCatalogue();

        }
        #endregion

        #region Public Method
        [HttpPost]
        [Route(Helpers.APIPrefix + "customer/registerinsertupdate")]
        public IActionResult OnCustomerRegister([FromBody] CatalogueRegisterModel model)
        {
            StatusCode stCode = new StatusCode();
            try
            {
               stCode = bLLCustomer.CustomerRegister(model, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())));

                if (stCode.Code == 200)
                {
                    //var myModel = stCode.Data as CustomerLoginResponseModel;
                    //myModel.Password = Security.EncryptValue(model.Password.ToString());
                    //stCode.Data = myModel;
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(stCode);

        }
        #endregion

        #region Public Method
        [HttpPost]
        [Route(Helpers.APIPrefix + "customer/login")]
        public IActionResult OnCustomerLogin([FromBody] CustomerLoginModel model)
        {
            StatusCode stCode = new StatusCode();
            try
            {
                stCode = bLLCustomer.CustomerLogin(model.EmailId.ToString(), model.Password.ToString());
                if (stCode.Code == 200)
                {
                    CustomerLoginResponseModel myModel = new CustomerLoginResponseModel();
                    myModel = stCode.Data as CustomerLoginResponseModel;
                    //myModel.Password = Security.EncryptValue(model.Password.ToString());
                    stCode.Data = myModel;

                    string userMasterId = myModel.UserRegistrationId.ToString(); 
                    string grant_type = Helpers.grant_type; 
                    string client_id = Helpers.client_id; 
                    string client_secret = Helpers.client_secret; 
                    string json = JsonConvert.SerializeObject(model); 

                    LoginSuccess tokenResponse = GetAccessToken(userMasterId, grant_type,"", client_id, client_secret, json);

                    myModel.AccessToken = tokenResponse.access_token; 
                    stCode.Data = myModel;
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(stCode);
        }
        #endregion

        [HttpPost]
        [Route(Helpers.APIPrefix + "customer/forgotpassword")]
        public IActionResult OnForgotpasssword([FromBody] ForgotpasswordModel model)
        {
            StatusCode stCode = new StatusCode();
            try
            {
                stCode = bLLCustomer.ForgotPassword(model, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())));
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(stCode);

        }

        [HttpGet]
        [AuthorizeAPI]
        [Route(Helpers.APIPrefix + "[controller]/versionInfo")]
        public IActionResult GetVersionInfo(string currentVersion, int appType)
        {
            StatusCode stCode = new StatusCode();
            try
            {
                stCode = bLLCustomer.VersionInfo(currentVersion, appType);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(stCode);
        }


        [HttpPost]
        [Route(Helpers.APIPrefix + "customer/sendresetlink")]
        public IActionResult SendResetLink([FromBody] ChangepasswordModel model)
        {
            StatusCode stCode = new StatusCode();
            var domainName = Helpers.WebHostUrl;
            try
            {
                stCode = bLLCustomer.SendResetLink(model, domainName);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                stCode.Code = (int)HttpStatusCode.InternalServerError;
                stCode.Message = ex.Message;
            }
            return Ok(stCode);
        }

       
        [HttpPost]
        [Route(Helpers.APIPrefix + "customer/resetpassword")]
        public IActionResult ResetPassword([FromBody] ForgotpasswordModel model)
        {
            StatusCode stCode = new StatusCode();
            try
            {
               
                string decryptedEmail = WriteUpEncryption.DecryptString(Helpers.SecretKey, model.EmailId);
                model.EmailId = decryptedEmail;

                stCode = bLLCustomer.ForgotPassword(model, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())));
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                stCode.Code = (int)HttpStatusCode.InternalServerError;
                stCode.Message = ex.Message;
            }
            return Ok(stCode);
        }

        public LoginSuccess GetAccessToken(string UserMasterId, string grant_type, string refresh_token, string client_id, string client_secret, string json)
        {
            LoginSuccess loginResponse = new LoginSuccess();
            try
            {
                var jwtToken = new JwtTokenBuilder()
                                        .AddSecurityKey(JwtSecurityKey.Create(Helpers.StaticConfig.GetSection("JWT:Key").Value))
                                        .AddSubject(Helpers.StaticConfig.GetSection("JWT:Subject").Value)
                                        .AddIssuer(Helpers.StaticConfig.GetSection("JWT:Issuer").Value)
                                        .AddAudience(Helpers.StaticConfig.GetSection("JWT:Audience").Value)
                                        .AddClaim(SessionValue.UserID.ToString(), UserMasterId) 
                                        .AddClaim("TokenStartDatimeTime", DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"))
                                        .AddClaim(SessionValue.grant_type.ToString(), grant_type)
                                        .AddClaim(SessionValue.client_id.ToString(), client_id)
                                        .AddClaim(SessionValue.client_secret.ToString(), client_secret)
                                        .AddExpiry(7 * 24 * 60 * 60);
                var token = jwtToken.Build();
                loginResponse.access_token = token.Value;
                loginResponse.expires_in = 7 * 24 * 60;
                loginResponse.token_type = "bearer";
                loginResponse.UserMasterId = UserMasterId;

                #region Api Login Details Add                
                APILoginDetails objAPILoginDetails = new APILoginDetails();
                objAPILoginDetails.APIName = "AccessTokenGet";
                objAPILoginDetails.TokenValue = token.Value;
                objAPILoginDetails.RequestedValue = json.ToString();
                #endregion
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return loginResponse;
        }
    
    }
}
