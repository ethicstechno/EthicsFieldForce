using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Transaction;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;

namespace FieldForceWeb.API.Controllers.Transaction
{
    public class DealerOrderController : BaseController
    {
        private readonly BLLAPILoginDetails _bllLoginDetails = new();
        private readonly BLLDealerOrder _bllDealerOrder = new();
        private readonly BLLOrder _bllOrder = new();

        public DealerOrderController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor) { }

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/default-settings/{formId?}")]
        public IActionResult GetDefaultSettings(long formId = 214)
        {
            var currentUserId = Convert.ToInt64(this.GetClaimsValue(SessionValue.UserID.ToString()));
            var payload = new UserFormWisePayLoad
            {
                UserId = currentUserId,
                FormId = formId,
                CompanyMasterId = 0,
                ParameterString = string.Empty
            };
            var response = _bllLoginDetails.UserFormWiseDefaultSetting(payload);
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/details/{orderId}")]
        public IActionResult GetOrderDetails(decimal orderId)
        {
            var response = _bllDealerOrder.GetOrderDetailsSession(orderId);
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/delete")]
        public IActionResult DeleteOrder([FromBody] OrderListDelete model)
        {
            var req = model ?? new OrderListDelete();
            if (req.UserId <= 0)
            {
                req.UserId = Convert.ToInt64(this.GetClaimsValue(SessionValue.UserID.ToString()));
            }
            var response = _bllOrder.OrderDelete(req);
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpGet]
        [Route(Helpers.APIPrefix + "[controller]/timeline/{orderId}")]
        public IActionResult GetTimeline(long orderId)
        {
            var response = _bllOrder.GetOrderStatusTimeLine(orderId);
            if (response != null) response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            return Ok(response);
        }
    }
}
