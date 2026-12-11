using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.MenuMaster;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.Services.MenuMaster;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace FieldForceWeb.API.Controllers.MenuMaster
{
    public class WebMenuItemDto
    {
        public decimal FormId { get; set; }
        public string MenuText { get; set; } = string.Empty;
        public string MenuDescription { get; set; } = string.Empty;
        public string NavigationUrl { get; set; } = string.Empty;
        public int ParentId { get; set; }
        public string Controller { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public string Icon { get; set; } = string.Empty;
        public string ImageSrc { get; set; } = string.Empty;
        public int DisplayRank { get; set; }
        public int MenuLevel { get; set; }
        public string MenuType { get; set; } = string.Empty;
        public bool AllowAdd { get; set; }
        public bool AllowView { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public bool AllowPrint { get; set; }
        public List<WebMenuItemDto> Children { get; set; } = new();
    }

    [Authorize]
    public class MenuController : BaseController
    {
        private readonly BLLMenuMaster _bllMenuMaster;
        private readonly RP_MenuMaster _rpMenuMaster;

        public MenuController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            _bllMenuMaster = new BLLMenuMaster();
            _rpMenuMaster = new RP_MenuMaster();
        }

        [HttpGet]
        [Route(Helpers.APIPrefix + "menu/list")]
        public IActionResult GetMenuByRole([FromQuery] decimal userRoleId, [FromQuery] short isAppReportFlag = 0)
        {
            var result = _bllMenuMaster.GetMenuByUserId(userRoleId, isAppReportFlag);
            return Ok(result);
        }

        [HttpGet]
        [Route(Helpers.APIPrefix + "menu/web-menus")]
        public IActionResult GetWebMenus([FromQuery] decimal userRoleId, [FromQuery] short isAppReportFlag = 0)
        {
            var statusCode = new StatusCode();
            try
            {
                var flatMenus = _rpMenuMaster.Get(userRoleId, Helpers.ConnectionString, isAppReportFlag)
                    .Where(m => !m.DeActivated && (m.HasAccess || m.AllowView || m.ParentId == 0))
                    .OrderBy(m => m.DisplayRank)
                    .ThenBy(m => m.MenuLevel)
                    .ToList();

                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = BuildMenuTree(flatMenus, 0);
                statusCode.Message = flatMenus.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return Ok(statusCode);
        }

        private static List<WebMenuItemDto> BuildMenuTree(
            List<FieldForceWeb.Model.MenuMaster.MenuMaster> allMenus,
            decimal parentId)
        {
            return allMenus
                .Where(m => m.ParentId == parentId)
                .OrderBy(m => m.DisplayRank)
                .ThenBy(m => m.MenuLevel)
                .Select(m => new WebMenuItemDto
                {
                    FormId = m.FormId,
                    MenuText = m.MenuText ?? string.Empty,
                    MenuDescription = m.MenuDescription ?? string.Empty,
                    NavigationUrl = m.NavigationUrl ?? string.Empty,
                    ParentId = m.ParentId,
                    Controller = m.Controller ?? string.Empty,
                    Action = m.Action ?? string.Empty,
                    Icon = m.Class ?? string.Empty,
                    ImageSrc = m.ImageSrc ?? string.Empty,
                    DisplayRank = m.DisplayRank,
                    MenuLevel = m.MenuLevel,
                    MenuType = m.MenuType ?? string.Empty,
                    AllowAdd = m.AllowAdd,
                    AllowView = m.AllowView,
                    AllowEdit = m.AllowEdit,
                    AllowDelete = m.AllowDelete,
                    AllowPrint = m.AllowPrint,
                    Children = string.Equals(m.MenuType, "R", StringComparison.OrdinalIgnoreCase)
                        ? new List<WebMenuItemDto>()
                        : BuildMenuTree(allMenus, m.FormId)
                })
                .ToList();
        }
    }
}
