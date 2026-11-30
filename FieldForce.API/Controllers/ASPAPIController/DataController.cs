using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.Helper;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;

using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Security.Claims;
using System.Web.Http;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class DataController : BaseController
    {
        #region Constructor
        public DataController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
        }
        #endregion

        [AllowAnonymous]
        [HttpGet]
        [Route("api/data/forall")]
        public System.Web.Http.IHttpActionResult Get()
        {
            return (IHttpActionResult)Ok("Now server time is: " + DateTime.Now.ToString());
        }

        [Authorize]
        [HttpGet]
        [Route("api/data/authenticate")]
        public System.Web.Http.IHttpActionResult GetForAuthenticate()
        {
            var identity = (ClaimsIdentity)User.Identity;
            return (IHttpActionResult)Ok("Hello " + identity.Name);
        }


        [System.Web.Http.Authorize(Roles = "admin")]
        [System.Web.Http.HttpGet]
        [System.Web.Http.Route("api/data/authorize")]
        public System.Web.Http.IHttpActionResult GetForAdmin()
        {
            var identity = (ClaimsIdentity)User.Identity;
            var roles = identity.Claims
                        .Where(c => c.Type == ClaimTypes.Role)
                        .Select(c => c.Value);
            return (IHttpActionResult)Ok("Hello " + identity.Name + " Role: " + string.Join(",", roles.ToList()));
        }
    }
}
