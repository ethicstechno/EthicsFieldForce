using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ControlSettingMaster;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.ControlSettingMaster;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace FieldForceWeb.API.Controllers.ControlSettingMaster
{
    [Authorize]
    public class ControlSettingMasterController : BaseController
    {
        private readonly BLLControlSettingMaster _bll = new();

        private static readonly List<object> _lookupSources = new()
        {
            new { value = "Country", label = "Country Master", endpoint = "/api/UserProfile/GetCountryList" },
            new { value = "State", label = "State Master", endpoint = "/api/UserProfile/GetStateList" },
            new { value = "City", label = "City Master", endpoint = "/api/UserProfile/GetCityList" },
            new { value = "Zone", label = "Zone Master", endpoint = "/api/UserProfile/GetZoneList" },
            new { value = "Department", label = "Department Master", endpoint = "/api/v1/Department/get" },
            new { value = "Designation", label = "Designation Master", endpoint = "/api/v1/Designation/get" },
            new { value = "VehicleType", label = "Vehicle Type Master", endpoint = "/api/v1/VehicleType/get" },
            new { value = "ExpenseType", label = "Expense Type Master", endpoint = "/api/Expense/GetExpenseTypeList" },
            new { value = "ProductGroup", label = "Product Group Master", endpoint = "/api/Order/GetProductGroupList" },
            new { value = "PartyDealer", label = "Party / Dealer Master", endpoint = "/api/AccountMaster/GetPartyDealerList" },
            new { value = "Users", label = "Users", endpoint = "/api/UserProfile/GetUserList" },
            new { value = "Category", label = "Category Master", endpoint = "/api/CategoryMaster/GetCategoryMasterList" },
            new { value = "Region", label = "Region (Dropdown)", endpoint = "/api/v1/dropdownmasterdetails/get?dropdownName=Region&parameterString=" },
            new { value = "IndustryType", label = "Industry Type (Dropdown)", endpoint = "/api/v1/dropdownmasterdetails/get?dropdownName=IndustryType&parameterString=" },
            new { value = "ReferenceSource", label = "Reference Source (Dropdown)", endpoint = "/api/v1/dropdownmasterdetails/get?dropdownName=ReferenceSource&parameterString=" },
            new { value = "Company", label = "Company Master", endpoint = "/api/CompanyMaster/CompanyMasterGet" },
            new { value = "Branch", label = "Branch Master", endpoint = "/api/BranchMaster/BranchMasterGet" },
            new { value = "Division", label = "Division Master", endpoint = "/api/DivisionMaster/DivisionMasterGet" },
            new { value = "VisitType", label = "Visit Type (Dropdown)", endpoint = "/api/v1/dropdownmasterdetails/get?dropdownName=VisitType&parameterString=" },
            new { value = "Stage", label = "Stage (Dropdown)", endpoint = "/api/v1/dropdownmasterdetails/get?dropdownName=Stage&parameterString=" },
            new { value = "LeaveType", label = "Leave Type Master", endpoint = "/api/Attendance/LeaveTypeGet" },
            new { value = "TransactionType", label = "Transaction Type (Dropdown)", endpoint = "/api/v1/dropdownmasterdetails/get?dropdownName=TransactionType&parameterString=" },
            new { value = "FreightTerms", label = "Freight Terms (Dropdown)", endpoint = "/api/v1/dropdownmasterdetails/get?dropdownName=FreightTerms&parameterString=" },
        };

        public ControlSettingMasterController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
        }

        [HttpGet]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/get/{formId}/{userId}/{pageName?}")]
        public IActionResult Get(
            [FromRoute] decimal formId,
            [FromRoute] decimal userId,
            [FromRoute] string? pageName,
            [FromQuery] decimal userRoleId = 0)
        {
            var conn = GetClaimsValue(SessionValue.connectionString.ToString());
            var result = _bll.GetSettings(formId, userId, pageName ?? string.Empty, userRoleId, conn);
            return Ok(result);
        }

        [HttpPost]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/user/insert-update")]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/insert-update")]
        public IActionResult SaveUserOverrides([FromBody] List<ControlSettingUserRequest> request)
        {
            var conn = GetClaimsValue(SessionValue.connectionString.ToString());
            var result = _bll.SaveUserOverrides(request ?? new List<ControlSettingUserRequest>(), conn);
            return Ok(result);
        }

        [HttpPost]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/role/insert-update")]
        public IActionResult SaveRoleOverrides([FromBody] List<ControlSettingRoleRequest> request)
        {
            var conn = GetClaimsValue(SessionValue.connectionString.ToString());
            var result = _bll.SaveRoleOverrides(request ?? new List<ControlSettingRoleRequest>(), conn);
            return Ok(result);
        }

        [HttpPost]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/insert-update-client")]
        public IActionResult SaveClientOrUdf([FromBody] ControlSettingClientRequest request)
        {
            var conn = GetClaimsValue(SessionValue.connectionString.ToString());
            var result = _bll.SaveClientOrUdf(request ?? new ControlSettingClientRequest(), conn);
            return Ok(result);
        }

        [HttpPost]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/client-delete")]
        public IActionResult DeleteClientOrUdf([FromBody] ControlSettingDeleteRequest request)
        {
            var conn = GetClaimsValue(SessionValue.connectionString.ToString());
            var result = _bll.DeleteClientOrUdf(
                request?.Id ?? 0,
                request?.FormId ?? 0,
                request?.ControlSettingMasterId ?? 0,
                request?.UserId ?? 1,
                conn);
            return Ok(result);
        }

        [HttpPost]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/user-delete")]
        public IActionResult DeleteUserOverride([FromBody] ControlSettingDeleteRequest request)
        {
            var conn = GetClaimsValue(SessionValue.connectionString.ToString());
            var result = _bll.DeleteUserOverride(request?.Id ?? 0, request?.UserId ?? 1, conn, request?.FormId ?? 0);
            return Ok(result);
        }

        [HttpPost]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/udf/insert-update")]
        public IActionResult SaveHeaderUdf([FromBody] HeaderUdfSaveRequest request)
        {
            var conn = GetClaimsValue(SessionValue.connectionString.ToString());
            var result = _bll.SaveHeaderUdf(request ?? new HeaderUdfSaveRequest(), conn);
            return Ok(result);
        }

        [HttpGet]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/udf/get")]
        public IActionResult GetHeaderUdf([FromQuery] string tableName, [FromQuery] string keyColumnName, [FromQuery] decimal keyId)
        {
            var conn = GetClaimsValue(SessionValue.connectionString.ToString());
            var data = _bll.GetHeaderUdf(tableName, keyColumnName, keyId, conn);
            return Ok(new StatusCode
            {
                Code = (int)HttpStatusCode.OK,
                Data = data,
                Message = data != null && data.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound
            });
        }

        [HttpGet]
        [Route(Helpers.APIPrefix + "ControlSettingMaster/lookup-source-search")]
        public IActionResult SearchLookupSources([FromQuery] string? q = "")
        {
            var term = (q ?? string.Empty).Trim();
            var data = string.IsNullOrEmpty(term)
                ? _lookupSources
                : _lookupSources.Where(x => x.ToString()!.Contains(term, StringComparison.OrdinalIgnoreCase)).ToList();

            return Ok(new StatusCode
            {
                Code = (int)HttpStatusCode.OK,
                Data = data,
                Message = MessageResources.DataFound
            });
        }
    }
}
