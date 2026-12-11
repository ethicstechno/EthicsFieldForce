using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using System.Collections.Concurrent;
using System.Data;
using System.Data.SqlClient;
using System.Net;
using System.Security.Claims;
using System.Text.Json;
using FieldForceWeb.API.oAuthHelpher;
using FieldForceWeb.BLL.Dashboard;
using FieldForceWeb.Helper;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;
using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Dashboard;
using FieldForceWeb.BLL.Common;

namespace FieldForceWeb.API.Controllers.Dashboard
{
    public class DashboardController : BaseController
    {
        #region Private Variable
        BLLAPILoginDetails bllAPILoginDetails = new BLLAPILoginDetails();
        private readonly BLLDashboardConfig _bllDashboardConfig = new BLLDashboardConfig();
        private static readonly ConcurrentDictionary<decimal, (decimal userRoleId, decimal clientId)> _userContextCache =
            new ConcurrentDictionary<decimal, (decimal userRoleId, decimal clientId)>();
        #endregion

        #region Constructor
        public DashboardController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            //bLLDashboard = new BLLDashboard();
            bllAPILoginDetails = new BLLAPILoginDetails();
            //bLLCreateDashboard = new BLLCreateDashboard();
            Helpers.hostingEnvironment = hostingEnvironment;
        }
        #endregion

        #region Public Method
        [HttpPost]
        [Route(Helpers.APIPrefix + "generate/token")]
        public IActionResult OnAuthorizedToken([FromBody] FieldForceWeb.Model.Common.Dashboard model)
        {
            StatusCode response = new StatusCode();
            try
            {
                ExceptionLog.WriteInfoLog("Call AccessTokenGet API", "LoginController", "OnAccessTokenGet");
                if (model != null)
                {
                    string crntGrantType = Helpers.grant_type;
                    string crntRefreshToken = Helpers.refresh_token;
                    string crntClientId = Helpers.client_id;
                    string crntClientSecret = Helpers.client_secret;

                    if (model.grant_type == crntGrantType
                        && model.refresh_token == crntRefreshToken
                        && model.client_id == crntClientId
                        && model.client_secret == crntClientSecret
                        )
                    {
                        response.Code = (int)HttpStatusCode.OK;
                        string json = JsonConvert.SerializeObject(model);
                        var loginResponse = GetAccessToken(model.UserID.ToString(), "1", model.grant_type, model.refresh_token, model.client_id, model.client_secret, json);
                        response.Data = loginResponse;
                    }
                    else
                    {
                        response.Data = null;
                        response.Message = "Invalid Credentials";
                        response.Code = (int)HttpStatusCode.NotFound;
                    }
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                response.Code = (int)HttpStatusCode.InternalServerError;
                response.Message = ex.Message;
            }
            if (response != null)
            {
                response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
            }
            return Ok(response);
        }

        public LoginSuccess GetAccessToken(string UserMasterId, string isFromWeb, string grant_type, string refresh_token, string client_id, string client_secret, string json)
        {
            LoginSuccess loginResponse = new LoginSuccess();
            try
            {
                var jwtToken = new JwtTokenBuilder()
                                        .AddSecurityKey(JwtSecurityKey.Create(Helpers.StaticConfig.GetSection("JWT:Key").Value))
                                        .AddSubject(Helpers.StaticConfig.GetSection("JWT:Subject").Value)
                                        .AddIssuer(Helpers.StaticConfig.GetSection("JWT:Issuer").Value)
                                        .AddAudience(Helpers.StaticConfig.GetSection("JWT:Audience").Value)
                                        .AddClaim(SessionValue.UserID.ToString(), UserMasterId) //.AddClaim(SessionValue.Gender.ToString(), obj.Gender)
                                        .AddClaim(SessionValue.connectionString.ToString(), Helpers.ConnectionString) //.AddClaim(SessionValue.Gender.ToString(), obj.Gender)
                                        .AddClaim("TokenStartDatimeTime", System.DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"))
                                        .AddClaim(SessionValue.isFromWeb.ToString(), isFromWeb)
                                        .AddClaim(SessionValue.grant_type.ToString(), grant_type)
                                        .AddClaim(SessionValue.refresh_token.ToString(), refresh_token)
                                        .AddClaim(SessionValue.client_id.ToString(), client_id)
                                        .AddClaim(SessionValue.client_secret.ToString(), client_secret)
                                        .AddExpiry(7 * 24 * 60 * 60);
                var token = jwtToken.Build();
                loginResponse.access_token = token.Value;
                loginResponse.expires_in = 7 * 24 * 60;
                loginResponse.token_type = "bearer";
                loginResponse.UserMasterId = UserMasterId;
                Decimal.TryParse(UserMasterId.ToString(), out decimal UUId);
                loginResponse.UserID = UUId;
                #region Api Login Details Add                
                APILoginDetails objAPILoginDetails = new APILoginDetails();
                objAPILoginDetails.APIName = "AccessTokenGet";
                objAPILoginDetails.TokenValue = token.Value;                
                objAPILoginDetails.RequestedValue = json.ToString();
                StatusCode sstatusCode = bllAPILoginDetails.APILoginDetailsInsert(objAPILoginDetails);                
                #endregion
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return loginResponse;
        }
        #endregion

        #region EthicsConnect-Style Dynamic Dashboard Endpoints
        [HttpGet]
        [Route("api/Dashboard/component/get/{dashboardComponentId}")]
        public async Task<IActionResult> GetDashboardComponent([FromRoute] decimal dashboardComponentId, [FromQuery] decimal formId = 0)
        {
            StatusCode result = new StatusCode();
            try
            {
                result = await Task.Run(() => _bllDashboardConfig.GetDashboardComponent(
                    dashboardComponentId,
                    formId,
                    Helpers.ConnectionString
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpGet]
        [Route("api/Dashboard/filter/{dashboardComponentId}")]
        public async Task<IActionResult> GetDashboardComponentFilter([FromRoute] decimal dashboardComponentId)
        {
            StatusCode result = new StatusCode();
            try
            {
                result = await Task.Run(() => _bllDashboardConfig.GetDashboardComponentFilter(
                    dashboardComponentId,
                    Helpers.ConnectionString
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("api/Dashboard/filter/insert-update")]
        public async Task<IActionResult> FilterInsertUpdate([FromBody] DashboardComponentFilter request)
        {
            StatusCode result = new StatusCode();
            try
            {
                result = await Task.Run(() => _bllDashboardConfig.DashboardComponentFilterInsertUpdate(
                    request,
                    Helpers.ConnectionString
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("api/Dashboard/filter/delete")]
        public async Task<IActionResult> FilterDelete([FromBody] DashboardDeleteRequest request)
        {
            StatusCode result = new StatusCode();
            try
            {
                result = await Task.Run(() => _bllDashboardConfig.DashboardComponentFilterDelete(
                    request.Id,
                    request.DashboardComponentId != 0 ? request.DashboardComponentId : request.FormId,
                    request.UserMasterId,
                    request.DeletedDeviceId ?? string.Empty,
                    Helpers.ConnectionString
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpGet]
        [Route("api/Dashboard/filter/lookup-source-search")]
        [Route("api/Dashboard/filter/lookup-search")]
        [Route("api/Dashboard/filter-lookup-search")]
        public async Task<IActionResult> DashboardFilterLookupSearch([FromQuery] string? searchString = null)
        {
            StatusCode result = new StatusCode();
            try
            {
                result = await Task.Run(() => _bllDashboardConfig.DashboardFilterLookupSearch(
                    searchString ?? string.Empty,
                    Helpers.ConnectionString
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpGet]
        [Route("api/Dashboard/filter/lookup-code-search")]
        [Route("api/Dashboard/filter-lookup-code-search")]
        public async Task<IActionResult> DashboardFilterLookupCodeSearch([FromQuery] string? searchString = null)
        {
            StatusCode result = new StatusCode();
            try
            {
                result = await Task.Run(() => _bllDashboardConfig.DashboardFilterLookupCodeSearch(
                    searchString ?? string.Empty,
                    Helpers.ConnectionString
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("api/Dashboard/component/insert-update")]
        public async Task<IActionResult> InsertUpdate([FromBody] DashboardComponent request)
        {
            StatusCode result = new StatusCode();
            try
            {
                // Duplicate Title Check
                bool isDuplicate = false;
                try
                {
                    using (var conn = new SqlConnection(Helpers.ConnectionString))
                    {
                        conn.Open();
                        using (var cmd = new SqlCommand(
                            "SELECT COUNT(1) FROM DashboardComponent WHERE ComponentTitle = @title AND DashboardComponentId <> @id AND IsDeleted = 0", conn))
                        {
                            cmd.Parameters.AddWithValue("@title", (request.ComponentTitle ?? string.Empty).Trim());
                            cmd.Parameters.AddWithValue("@id", request.DashboardComponentId);
                            isDuplicate = Convert.ToInt32(cmd.ExecuteScalar()) > 0;
                        }
                    }
                }
                catch { }

                if (isDuplicate)
                {
                    result.Code = 409;
                    result.Message = "Component title already exists.";
                    return Ok(result);
                }

                decimal entryUserMasterId = request.CreatedByUserMasterId > 0
                    ? request.CreatedByUserMasterId
                    : (request.UpdatedByUserMasterId ?? 0);

                result = await Task.Run(() => _bllDashboardConfig.DashboardComponentInsertUpdate(
                    request,
                    Helpers.ConnectionString,
                    entryUserMasterId,
                    "1.0"
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("api/Dashboard/component/delete")]
        public async Task<IActionResult> Delete([FromBody] DashboardDeleteRequest request)
        {
            StatusCode result = new StatusCode();
            try
            {
                result = await Task.Run(() => _bllDashboardConfig.DashboardDelete(
                    request,
                    Helpers.ConnectionString
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpGet]
        [Route("api/Dashboard/component-types")]
        public IActionResult GetComponentTypes()
        {
            StatusCode result = new StatusCode();
            try
            {
                var list = new List<object>();
                using (var conn = new SqlConnection(Helpers.ConnectionString))
                using (var cmd = new SqlCommand("SELECT ComponentTypeId, ComponentTypeName FROM dbo.ComponentType WITH (NOLOCK) ORDER BY ComponentTypeId ASC", conn))
                {
                    conn.Open();
                    using var reader = cmd.ExecuteReader();
                    while (reader.Read())
                    {
                        list.Add(new
                        {
                            componentTypeId = reader["ComponentTypeId"] != DBNull.Value ? Convert.ToInt32(reader["ComponentTypeId"]) : 0,
                            componentTypeName = reader["ComponentTypeName"]?.ToString() ?? string.Empty
                        });
                    }
                }
                result.Code = 200;
                result.Data = list;
                result.Message = list.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound;
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("api/Dashboard/component/list")]
        public async Task<IActionResult> List([FromBody] DashboardSearchRequest? request = null)
        {
            StatusCode result = new StatusCode();
            try
            {
                if (request == null)
                {
                    request = new DashboardSearchRequest { PageIndex = 1, PageSize = 10 };
                }

                result = await Task.Run(() => _bllDashboardConfig.DashboardComponentList(
                    request,
                    Helpers.ConnectionString
                ));
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("api/Dashboard/get")]
        public async Task<IActionResult> GetWidgetData([FromBody] DashboardDataRequest request)
        {
            StatusCode result = new StatusCode();
            try
            {
                var layoutResult = await Task.Run(() => _bllDashboardConfig.GetDashboardLayout(request.DashboardComponentId, 101, Helpers.ConnectionString));
                if (layoutResult.Code == 200 && layoutResult.Data is List<object> tables && tables.Count > 1)
                {
                    var components = tables[1] as List<DashboardComponent>;
                    var component = components?.FirstOrDefault(c => c.DashboardComponentId == request.DashboardComponentId);
                    if (component == null)
                    {
                        result.Code = 404;
                        result.Message = "Component not found.";
                    }
                    else
                    {
                        if (request.Parameters == null)
                        {
                            request.Parameters = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
                        }
                        else
                        {
                            var temp = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
                            foreach (var kvp in request.Parameters)
                            {
                                if (temp.TryGetValue(kvp.Key, out var existingVal))
                                {
                                    string? existingStr = existingVal?.ToString();
                                    string? newStr = kvp.Value?.ToString();
                                    if (string.IsNullOrEmpty(existingStr) && !string.IsNullOrEmpty(newStr))
                                    {
                                        temp[kvp.Key] = kvp.Value!;
                                    }
                                }
                                else
                                {
                                    temp[kvp.Key] = kvp.Value!;
                                }
                            }
                            request.Parameters = temp;
                        }

                        var userMasterId = GetCurrentUserId();
                        var (userRoleId, clientId) = GetUserContext(userMasterId);

                        if (!request.Parameters.ContainsKey("userMasterId") && !request.Parameters.ContainsKey("@userMasterId"))
                        {
                            request.Parameters["userMasterId"] = userMasterId;
                        }
                        if (!request.Parameters.ContainsKey("userRoleId") && !request.Parameters.ContainsKey("@userRoleId"))
                        {
                            request.Parameters["userRoleId"] = userRoleId;
                        }
                        if (!request.Parameters.ContainsKey("clientId") && !request.Parameters.ContainsKey("@clientId"))
                        {
                            request.Parameters["clientId"] = clientId;
                        }

                        if (!request.Parameters.ContainsKey("formId") && !request.Parameters.ContainsKey("@formId"))
                        {
                            request.Parameters["formId"] = component.SourceFormId > 0 ? (int)component.SourceFormId : 101;
                        }

                        if (!request.Parameters.ContainsKey("componentTitle") && !request.Parameters.ContainsKey("@componentTitle"))
                        {
                            request.Parameters["componentTitle"] = component.ComponentTitle;
                        }

                        if (!string.IsNullOrEmpty(request.DrilldownStoreProcedure))
                        {
                            string? otherCrit = null;
                            if (request.Parameters.ContainsKey("otherCriteria"))
                            {
                                otherCrit = request.Parameters["otherCriteria"]?.ToString();
                            }
                            else if (request.Parameters.ContainsKey("otherCritarea"))
                            {
                                otherCrit = request.Parameters["otherCritarea"]?.ToString();
                            }

                            if (!string.IsNullOrEmpty(otherCrit))
                            {
                                if (!request.Parameters.ContainsKey("drilldownCritarea") && !request.Parameters.ContainsKey("@drilldownCritarea"))
                                {
                                    request.Parameters["drilldownCritarea"] = otherCrit;
                                }
                                if (!request.Parameters.ContainsKey("drilldownCriteria") && !request.Parameters.ContainsKey("@drilldownCriteria"))
                                {
                                    request.Parameters["drilldownCriteria"] = otherCrit;
                                }
                            }

                            var sanitizedParams = SanitizeParameters(request.Parameters);
                            result = await Task.Run(() => _bllDashboardConfig.GetDashboardData(
                                request.DrilldownStoreProcedure.Trim(),
                                sanitizedParams,
                                Helpers.ConnectionString
                            ));
                        }
                        else if (string.IsNullOrEmpty(component.ResultStoreProcedure))
                        {
                            result.Code = 400;
                            result.Message = "Component has no associated stored procedure.";
                        }
                        else
                        {
                            var sanitizedParams = SanitizeParameters(request.Parameters);
                            result = await Task.Run(() => _bllDashboardConfig.GetDashboardData(
                                component.ResultStoreProcedure,
                                sanitizedParams,
                                Helpers.ConnectionString
                            ));
                        }
                    }
                }
                else
                {
                    result.Code = 404;
                    result.Message = "Component not found.";
                }
            }
            catch (Exception ex)
            {
                result.Code = 500;
                result.Message = ex.Message;
            }
            return Ok(result);
        }

        private decimal GetCurrentUserId()
        {
            var claim = User.FindFirst(SessionValue.UserID.ToString())?.Value
                     ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                     ?? User.FindFirst("UserMasterId")?.Value
                     ?? "0";
            return decimal.TryParse(claim, out var id) ? id : 0;
        }

        private (decimal userRoleId, decimal clientId) GetUserContext(decimal userMasterId)
        {
            if (userMasterId <= 0) return (0, 0);
            if (_userContextCache.TryGetValue(userMasterId, out var cached)) return cached;

            try
            {
                using (var conn = new SqlConnection(Helpers.ConnectionString))
                {
                    conn.Open();
                    using (var cmd = new SqlCommand(
                        "SELECT UserRoleId, ClientId FROM UserMaster WHERE UserMasterId = @userMasterId AND IsDeleted = 0", conn))
                    {
                        cmd.Parameters.AddWithValue("@userMasterId", userMasterId);
                        using (var reader = cmd.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                decimal userRoleId = reader.IsDBNull(0) ? 0 : Convert.ToDecimal(reader[0]);
                                decimal clientId = reader.IsDBNull(1) ? 0 : Convert.ToDecimal(reader[1]);
                                var context = (userRoleId, clientId);
                                _userContextCache[userMasterId] = context;
                                return context;
                            }
                        }
                    }
                }
            }
            catch { }
            return (0, 0);
        }

        private Dictionary<string, object> SanitizeParameters(Dictionary<string, object> parameters)
        {
            if (parameters == null) return new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
            var sanitized = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
            foreach (var kvp in parameters)
            {
                ProcessParameterValue(kvp.Key, kvp.Value, sanitized);
            }
            return sanitized;
        }

        private void ProcessParameterValue(string key, object val, Dictionary<string, object> target)
        {
            if (val is JsonElement element)
            {
                if (element.ValueKind == JsonValueKind.Object)
                {
                    foreach (var prop in element.EnumerateObject())
                    {
                        string propName = prop.Name;
                        target[key + propName] = ConvertJsonElement(prop.Value)!;
                        if (!target.ContainsKey(propName))
                        {
                            target[propName] = ConvertJsonElement(prop.Value)!;
                        }
                    }
                }
                else
                {
                    target[key] = ConvertJsonElement(val)!;
                }
            }
            else if (val is System.Collections.IDictionary dict)
            {
                foreach (System.Collections.DictionaryEntry de in dict)
                {
                    string propName = de.Key?.ToString() ?? "";
                    if (!string.IsNullOrEmpty(propName))
                    {
                        target[key + propName] = ConvertJsonElement(de.Value!)!;
                        if (!target.ContainsKey(propName))
                        {
                            target[propName] = ConvertJsonElement(de.Value)!;
                        }
                    }
                }
            }
            else
            {
                target[key] = ConvertJsonElement(val)!;
            }
        }

        private object? ConvertJsonElement(object? val)
        {
            if (val is JsonElement element)
            {
                switch (element.ValueKind)
                {
                    case JsonValueKind.String:
                        string? str = element.GetString();
                        if (string.IsNullOrWhiteSpace(str) || str.Equals("null", StringComparison.OrdinalIgnoreCase)) return null;
                        return str;
                    case JsonValueKind.Number:
                        if (element.TryGetInt32(out int i)) return i;
                        if (element.TryGetInt64(out long l)) return l;
                        if (element.TryGetDouble(out double d)) return d;
                        return element.GetRawText();
                    case JsonValueKind.True:
                        return true;
                    case JsonValueKind.False:
                        return false;
                    case JsonValueKind.Null:
                        return null;
                    default:
                        return null;
                }
            }
            else if (val is string strVal)
            {
                if (string.IsNullOrWhiteSpace(strVal) || strVal.Equals("null", StringComparison.OrdinalIgnoreCase)) return null;
                return strVal;
            }
            return val;
        }
        #endregion

    }

    public class DashboardDataRequest
    {
        public decimal DashboardComponentId { get; set; }
        public string? DrilldownStoreProcedure { get; set; }
        public Dictionary<string, object> Parameters { get; set; } = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
    }
}
