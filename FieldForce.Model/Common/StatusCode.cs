using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Common
{
    public class StatusCode
    {
        public string Status_cd { get; set; }
        public int Code { get; set; }
        public object Data { get; set; }
        public string Message { get; set; } = String.Empty;
        public Error Error { get; set; }
        public string CurrentDateTime { get; set; } = "";
        public StatusCode()
        {
            Error = new Error();
        }
    }
    public class Error
    {
        public string Error_cd { get; set; }
        public string Error_msg { get; set; }
        public string Code { get; set; }
        public string Message { get; set; }
        public string Origin { get; set; }
        public void GetNormalError(string code, string message, string origin = "")
        {
            this.Code = code;
            this.Message = message;
            this.Origin = origin;
        }
        public void GetExceptionError(string message)
        {
            this.Code = ((int)HttpStatusCode.InternalServerError).ToString();
            this.Message = message;
            this.Origin = string.Empty;
        }

    }

    public class StatusCode<T>
    {
        public int Code { get; set; }
        public T Data { get; set; }
        public string Message { get; set; } = String.Empty;
        public Error Error { get; set; }
        public StatusCode()
        {
            Error = new Error();
        }
        public string ToJson()
        {
            return JsonConvert.SerializeObject(this);
        }
    }
}
