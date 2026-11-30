using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Common
{
    public class APILoginDetails
    {
        public string TokenValue { get; set; } = string.Empty;
        public string APIName { get; set; } = string.Empty;
        public string RequestedValue { get; set; } = string.Empty;        
    }

    public class APIStringModel
    {
        public string KeysValue { get; set; }
    }

    public class LoginParameters
    {
        public string ParameterData { get; set; }
    }
}
