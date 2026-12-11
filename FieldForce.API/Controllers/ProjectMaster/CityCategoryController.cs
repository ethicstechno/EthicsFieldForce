using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.ProjectMaster;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.ProjectMaster;
using Microsoft.AspNetCore.Mvc;

namespace FieldForceWeb.API.Controllers.ProjectMaster
{
    public class CityCategoryController : BaseController
    {
        private readonly BLLCityCategory _bll = new();

        public CityCategoryController(IHttpContextAccessor httpContextAccessor)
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
            var response = _bll.GetById(id, this.GetClaimsValue(SessionValue.connectionString.ToString()));
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/insertupdate")]
        public IActionResult InsertUpdate([FromBody] CityCategoryInsertUpdate model)
        {
            var response = _bll.CityCategoryInsertUpdate(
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
    }
}
