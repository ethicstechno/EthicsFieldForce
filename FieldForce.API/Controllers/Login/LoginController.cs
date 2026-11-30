using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Login;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Login;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.Login
{
    public class LoginController : BaseController
    {
        #region Private Variable
        BLLLogin bLLLogin;
        private readonly JwtTokenService _jwtTokenService;
        #endregion

        #region Constructor
        public LoginController(
            IHostingEnvironment hostingEnvironment,
            IHttpContextAccessor httpContextAccessor,
            JwtTokenService jwtTokenService)
            : base(httpContextAccessor)
        {
            bLLLogin = new BLLLogin();
            _jwtTokenService = jwtTokenService;
            Helpers.hostingEnvironment = hostingEnvironment;
        }
        #endregion

        #region Public Method
        [AllowAnonymous]
        [HttpPost]
        [Route(Helpers.APIPrefix + "user/login")]
        public IActionResult OnUserLogin([FromBody] LoginModel model)
        {
            StatusCode stCode = new StatusCode();
            try
            {
                stCode = bLLLogin.UserLogin(model.userEmailId.ToString(), model.password.ToString());
                if (stCode.Code == 200 && stCode.Data is LoginResponseModel myModel)
                {
                    myModel.Password = Security.EncryptValue(model.password.ToString());
                    var (accessToken, jti) = _jwtTokenService.GenerateAccessToken(
                        myModel.UserID,
                        myModel.UserName ?? model.userEmailId);
                    myModel.Token = accessToken;
                    myModel.Jti = jti;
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

    }
}
