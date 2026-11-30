using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc;
using System.Text;
using FieldForceWeb.Helper;
using Newtonsoft.Json;
//using FieldForceWeb.Model;
using System.Net;
using FieldForceWeb.Model.Common;
using FieldForceWeb.BLL.Common;

namespace FieldForceWeb.API.oAuthHelpher
{
    public class AuthorizeAPIAttribute : ActionFilterAttribute
    {
        public override void OnActionExecuting(ActionExecutingContext context)
        {
            var isValid = false;
            try
            {
                if (context != null && context.HttpContext != null && context.HttpContext.User != null && context.HttpContext.User.Claims != null && context.HttpContext.User.Claims.Count() > 0)
                {
                    try
                    {
                        ExceptionLog.WriteInfoLog(("Call :" + context.HttpContext.Request.RouteValues["action"].ToString()), context.HttpContext.Request.RouteValues["action"].ToString(), context.HttpContext.Request.RouteValues["controller"].ToString());
                    }
                    catch (Exception ex)
                    {
                        ExceptionLog.WriteErrorLog(ex);
                    }

                    string tokenPassed = context.HttpContext.Request.Headers.Authorization.ToString();
                    tokenPassed = tokenPassed.Replace("Bearer ", "");
                    BLLAPILoginDetails objBLLAPILoginDetails = new BLLAPILoginDetails();
                    APILoginDetails objApiLoginDetails = new APILoginDetails();
                    objApiLoginDetails.TokenValue = tokenPassed;
                    string connectionString = "";
                    if (((System.Security.Claims.ClaimsIdentity)context.HttpContext.User.Identity).Claims.Where(x => x.Type == "connectionString").Count() > 0)
                    {
                        connectionString = ((System.Security.Claims.ClaimsIdentity)context.HttpContext.User.Identity).Claims.Where(x => x.Type == "connectionString").Select(y => y.Value).First();

                    }

                    var hasJti = ((System.Security.Claims.ClaimsIdentity)context.HttpContext.User.Identity)
                        .Claims.Any(x => x.Type == System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Jti);

                    if (!hasJti)
                    {
                        StatusCode stsCd2 = objBLLAPILoginDetails.APILoginDetailsExpiryCheck(objApiLoginDetails);
                        if (stsCd2 != null && stsCd2.Code != (int)HttpStatusCode.OK)
                        {
                            var respone2 = new StatusCode()
                            {
                                Code = StatusCodes.Status401Unauthorized,
                                Message = "Authorization is Requierd",
                                Data = null,
                                CurrentDateTime = Helpers.GetUTCWiseCurrentDatime()
                            };
                            context.Result = new UnauthorizedObjectResult(respone2);
                            isValid = true;
                        }
                    }

                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            //write my validation and authorization logic here 
            if (!context.HttpContext.User.Identity.IsAuthenticated && isValid == false)
            {
                var respone = new StatusCode()
                {
                    Code = StatusCodes.Status401Unauthorized,
                    Message = "Authorization is Requierd",
                    Data = null
                };
                context.Result = new UnauthorizedObjectResult(respone);
            }
            base.OnActionExecuting(context);
        }
    }
    public class LoggerAttribute : ActionFilterAttribute
    {
        public override void OnActionExecuting(ActionExecutingContext context)
        {
            string LogFormat = Convert.ToString(Helpers.GetServerDate()) + " " + Convert.ToString(Helpers.ClientIPAddress()) + " ==> ";
            // Get the method name, URL, request, and header information
            string methodName = context.ActionDescriptor.DisplayName;
            string url = context.HttpContext.Request.Path.Value;
            string requestBody = JsonConvert.SerializeObject(context.ActionArguments);
            string method = context.HttpContext.Request.Method;
            string queryString = context.HttpContext.Request.QueryString.ToString();

            System.Text.StringBuilder sb = new StringBuilder("");
            sb.Append(Environment.NewLine);
            sb.Append("-----------------------------" + Environment.NewLine);
            sb.Append("Call Method : " + methodName + Environment.NewLine);
            sb.Append("URL : " + url + Environment.NewLine);
            sb.Append("QueryString : " + queryString + Environment.NewLine);
            sb.Append("Method : " + method + Environment.NewLine);
            sb.Append("Body : " + requestBody + Environment.NewLine);
            sb.Append("-----------------------------" + Environment.NewLine);

            ExceptionLog.Info("Request " + sb.ToString());
            base.OnActionExecuting(context);
        }
        public override void OnActionExecuted(ActionExecutedContext context)
        {

            string responseBody = JsonConvert.SerializeObject(context.Result);
            string methodName = context.ActionDescriptor.DisplayName;
            string url = context.HttpContext.Request.Path.Value;
            string method = context.HttpContext.Request.Method;
            string queryString = context.HttpContext.Request.QueryString.ToString();

            System.Text.StringBuilder sb = new StringBuilder("");
            sb.Append(Environment.NewLine);
            sb.Append("-----------------------------" + Environment.NewLine);
            sb.Append("Call Method : " + methodName + Environment.NewLine);
            sb.Append("URL : " + url + Environment.NewLine);
            sb.Append("QueryString : " + queryString + Environment.NewLine);
            sb.Append("Method : " + method + Environment.NewLine);
            sb.Append("Response : " + responseBody + Environment.NewLine);
            sb.Append("-----------------------------" + Environment.NewLine);

            ExceptionLog.Info("Response " + sb.ToString());
            // Log the response

            base.OnActionExecuted(context);
        }
    }
}
