using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Expenses;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Expenses;
using Microsoft.AspNetCore.Mvc;

namespace FieldForceWeb.API.Controllers.Expenses
{
    public class ExpensesController : BaseController
    {
        private readonly BLLExpenses _bll = new();

        public ExpensesController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor) { }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/get")]
        public IActionResult Get([FromBody] ExpenseGet? request)
        {
            var req = request ?? new ExpenseGet();
            var currentUserId = Convert.ToInt32(this.GetClaimsValue(SessionValue.UserID.ToString()));
            if (req.UserId <= 0) req.UserId = currentUserId;
            if (req.EntryUserId <= 0) req.EntryUserId = currentUserId;

            var response = _bll.GetExpenseToApprove(req);
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        [AuthorizeAPI]
        [HttpPost]
        [Route(Helpers.APIPrefix + "[controller]/mass-approve")]
        public IActionResult MassApprove([FromBody] List<ExpenseApprove>? items)
        {
            var currentUserId = Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString()));
            var response = _bll.ExpenseMassApprove(items ?? new List<ExpenseApprove>(), currentUserId);
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }
    }
}
