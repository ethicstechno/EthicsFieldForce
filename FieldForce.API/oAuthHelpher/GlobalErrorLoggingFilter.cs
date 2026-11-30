using FieldForceWeb.Helper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace FieldForceWeb.API.oAuthHelpher
{
    public class GlobalErrorLoggingFilter : IActionFilter
    {
        public void OnActionExecuting(ActionExecutingContext context)
        {
        }

        public void OnActionExecuted(ActionExecutedContext context)
        {
            if (context.Exception != null)
            {
                ExceptionLog.WriteErrorLog(context.Exception);
                return;
            }

            if (context.Result is OkObjectResult okResult && okResult.Value != null)
            {
                var valueType = okResult.Value.GetType();
                int code = 0;
                string message = string.Empty;

                try
                {
                    var codeProp = valueType.GetProperty("Code");
                    if (codeProp != null)
                    {
                        code = Convert.ToInt32(codeProp.GetValue(okResult.Value));
                    }

                    var msgProp = valueType.GetProperty("Message");
                    if (msgProp != null)
                    {
                        message = msgProp.GetValue(okResult.Value)?.ToString() ?? string.Empty;
                    }
                }
                catch
                {
                    // Ignore reflection errors
                }

                if (code == 500)
                {
                    ExceptionLog.WriteErrorLog(new Exception($"API 500 Response: {message}"));
                }
            }
        }
    }
}
