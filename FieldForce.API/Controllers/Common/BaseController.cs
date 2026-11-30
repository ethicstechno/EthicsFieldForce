using FieldForceWeb.API.oAuthHelpher;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FieldForceWeb.API.Controllers.Common
{
    [Logger]
    public class BaseController : ControllerBase
    {
        private IHttpContextAccessor _httpContextAccessor;
        public BaseController(IHttpContextAccessor httpContextAccessor)
        {
            this._httpContextAccessor = httpContextAccessor;
        }
        public BaseController()
        {
        }
        public string GetClaimsValue(string claimType)
        {
            var identity = User?.Identity as ClaimsIdentity;
            var claimValue = identity?.Claims
                        .Where(c => c.Type == claimType)
                        .Select(c => c.Value)
                        .FirstOrDefault();

            if (string.IsNullOrEmpty(claimValue) && claimType == FieldForceWeb.Helper.SessionValue.connectionString.ToString())
            {
                return FieldForceWeb.Helper.Helpers.ConnectionString;
            }

            return claimValue ?? string.Empty;
        }
    }
}
