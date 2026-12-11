using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.ProjectMaster;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace FieldForceWeb.API.Controllers.ProjectMaster
{
    public class MediaLibraryController : BaseController
    {
        private readonly BLLMediaLibrary _bll = new();

        public MediaLibraryController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor) { }

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/get")]
        public IActionResult Get([FromQuery] long sourceFormId = 0)
        {
            var response = _bll.Search("", this.GetClaimsValue(SessionValue.connectionString.ToString()), sourceFormId);
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/view/{id}")]
        public IActionResult View(decimal id)
        {
            var item = _bll.GetById(id, this.GetClaimsValue(SessionValue.connectionString.ToString()));
            return Ok(new StatusCode
            {
                Code = item != null ? (int)HttpStatusCode.OK : (int)HttpStatusCode.NotFound,
                Data = item,
                Message = item != null ? MessageResources.Success : "Media not found.",
                CurrentDateTime = Helpers.GetUTCWiseCurrentDatime()
            });
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/insertupdate")]
        public IActionResult InsertUpdate([FromBody] MediaLibrary model)
        {
            var response = _bll.MediaLibraryInsertUpdate(
                model,
                Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())),
                Helpers.Version,
                this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/delete")]
        public IActionResult Delete([FromBody] PassId model)
        {
            var response = _bll.Delete(
                model.ID,
                Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())),
                this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/detailsdelete")]
        public IActionResult DetailsDelete([FromBody] PassId model)
        {
            var response = _bll.DetailsDelete(
                model.ID,
                Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())),
                this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }
    }
}
