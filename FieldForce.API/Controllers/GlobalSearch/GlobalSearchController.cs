using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.GlobalSearch;
using FieldForceWeb.Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FieldForceWeb.API.Controllers.GlobalSearch
{
    [Authorize]
    public class GlobalSearchController : BaseController
    {
        private readonly BLLGlobalSearch _bll = new();

        public GlobalSearchController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
        }

        [HttpGet]
        [Route("api/GlobalSearch")]
        public IActionResult Search(
            [FromQuery] string q = "",
            [FromQuery] int userMasterId = 0,
            [FromQuery] int limit = 5)
        {
            var response = _bll.Search(q, userMasterId, limit, Helpers.ConnectionString);
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }
    }
}
