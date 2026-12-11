using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.Services.MenuMaster;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Net;

namespace FieldForceWeb.API.Controllers.MenuMaster
{
    public class MenuLayoutSaveNodeDto
    {
        public string? TempKey { get; set; }
        public decimal FormId { get; set; }
        public string MenuText { get; set; } = string.Empty;
        public string? ParentKey { get; set; }
        public decimal ParentId { get; set; }
        public int DisplayRank { get; set; }
        public bool IsVisible { get; set; } = true;
        public bool IsFolder { get; set; }
        public string MenuType { get; set; } = "M";
    }

    [Authorize]
    public class MenuLayoutController : BaseController
    {
        private readonly RP_MenuLayout _rpMenuLayout;

        public MenuLayoutController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            _rpMenuLayout = new RP_MenuLayout();
        }

        [HttpGet]
        [Route("api/MenuLayout/get")]
        public IActionResult Get([FromQuery] int clientId = 1)
        {
            var statusCode = new StatusCode();
            try
            {
                var items = _rpMenuLayout.Get(clientId, Helpers.ConnectionString);
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = items;
                statusCode.Message = items.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return Ok(statusCode);
        }

        [HttpPost]
        [Route("api/MenuLayout/save")]
        public IActionResult Save([FromQuery] int clientId = 1, [FromBody] List<MenuLayoutSaveNodeDto>? nodes = null)
        {
            var statusCode = new StatusCode();
            try
            {
                var json = JsonConvert.SerializeObject(nodes ?? new List<MenuLayoutSaveNodeDto>(),
                    new JsonSerializerSettings { ContractResolver = new Newtonsoft.Json.Serialization.CamelCasePropertyNamesContractResolver() });
                _rpMenuLayout.Save(clientId, json, Helpers.ConnectionString);
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Menu layout saved successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return Ok(statusCode);
        }

        [HttpPost]
        [Route("api/MenuLayout/reset")]
        public IActionResult Reset([FromQuery] int clientId = 1)
        {
            var statusCode = new StatusCode();
            try
            {
                _rpMenuLayout.Reset(clientId, Helpers.ConnectionString);
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Menu layout reset to default.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return Ok(statusCode);
        }

        [HttpGet]
        [Route("api/MenuLayout/forms")]
        public IActionResult Forms()
        {
            var statusCode = new StatusCode();
            try
            {
                var forms = _rpMenuLayout.GetForms(Helpers.ConnectionString);
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = forms;
                statusCode.Message = forms.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return Ok(statusCode);
        }

        [HttpGet]
        [Route("api/MenuLayout/checkFormInUse")]
        public IActionResult CheckFormInUse([FromQuery] decimal formId = 0)
        {
            var statusCode = new StatusCode();
            try
            {
                var (isInUse, reason) = _rpMenuLayout.CheckFormInUse(formId, Helpers.ConnectionString);
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = new { isInUse, reason };
                statusCode.Message = isInUse ? reason : "Form is not in use.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return Ok(statusCode);
        }

        [HttpPost]
        [Route("api/MenuLayout/clone")]
        public IActionResult Clone([FromQuery] int clientId = 1, [FromQuery] decimal formId = 0, [FromBody] MenuLayoutCloneRequestDto? req = null)
        {
            var statusCode = new StatusCode();
            try
            {
                string newName = (req?.NewFormName ?? string.Empty).Trim();
                if (formId <= 0 || string.IsNullOrEmpty(newName))
                {
                    statusCode.Code = (int)HttpStatusCode.BadRequest;
                    statusCode.Message = "Source formId and newFormName are required.";
                    return Ok(statusCode);
                }
                var newFormId = _rpMenuLayout.CloneForm(clientId, formId, newName, Helpers.ConnectionString);
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = new { newFormId, menuText = newName };
                statusCode.Message = "Form cloned successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return Ok(statusCode);
        }

        [HttpPost]
        [Route("api/MenuLayout/deleteForm")]
        public IActionResult DeleteForm([FromQuery] decimal formId = 0)
        {
            var statusCode = new StatusCode();
            try
            {
                var (isInUse, reason) = _rpMenuLayout.CheckFormInUse(formId, Helpers.ConnectionString);
                if (isInUse)
                {
                    statusCode.Code = (int)HttpStatusCode.BadRequest;
                    statusCode.Message = reason;
                    return Ok(statusCode);
                }
                _rpMenuLayout.DeleteForm(formId, Helpers.ConnectionString);
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Form deleted successfully.";
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return Ok(statusCode);
        }
    }

    public class MenuLayoutCloneRequestDto
    {
        public string NewFormName { get; set; } = string.Empty;
    }
}
