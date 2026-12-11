using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Net;

namespace FieldForceWeb.API.Controllers.Report
{
    public class LiveLocationMapItemDto
    {
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string PersonalMobileNo { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string Location { get; set; } = string.Empty;
        public string LocationType { get; set; } = string.Empty;
        public string LocationTime { get; set; } = string.Empty;
        public string TripDate { get; set; } = string.Empty;
        public DateTime? EventDateTime { get; set; }
    }

    public class LiveLocationMapResponseDto
    {
        public List<LiveLocationMapItemDto> Items { get; set; } = new();
        public int TotalCount { get; set; }
        public int PunchInCount { get; set; }
        public int PunchOutCount { get; set; }
        public string GoogleApiKey { get; set; } = string.Empty;
    }

    [Authorize]
    public class LiveLocationController : BaseController
    {
        public LiveLocationController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
        }

        [HttpGet]
        [Route("api/LiveLocation/GetLiveLocationData")]
        public IActionResult GetLiveLocationData([FromQuery] int userId = 0)
        {
            var statusCode = new StatusCode();
            try
            {
                var items = new List<LiveLocationMapItemDto>();

                using (var conn = new SqlConnection(Helpers.ConnectionString))
                using (var cmd = new SqlCommand("dbo.spLiveLocationMap_ListAll", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@pUserId", userId);

                    conn.Open();
                    using var reader = cmd.ExecuteReader();
                    var cols = Enumerable.Range(0, reader.FieldCount)
                        .Select(reader.GetName)
                        .ToHashSet(StringComparer.OrdinalIgnoreCase);

                    while (reader.Read())
                    {
                        var eventDt = cols.Contains("EventDateTime") && reader["EventDateTime"] != DBNull.Value
                            ? Convert.ToDateTime(reader["EventDateTime"])
                            : (cols.Contains("MCreateDateTime") && reader["MCreateDateTime"] != DBNull.Value
                                ? Convert.ToDateTime(reader["MCreateDateTime"])
                                : (cols.Contains("CreateDateTime") && reader["CreateDateTime"] != DBNull.Value
                                    ? Convert.ToDateTime(reader["CreateDateTime"])
                                    : (DateTime?)null));

                        items.Add(new LiveLocationMapItemDto
                        {
                            UserId = cols.Contains("UserId") && reader["UserId"] != DBNull.Value ? Convert.ToInt32(reader["UserId"]) : 0,
                            UserName = cols.Contains("UserName") ? reader["UserName"]?.ToString() ?? string.Empty : string.Empty,
                            PersonalMobileNo = cols.Contains("PersonalMobileNo") ? reader["PersonalMobileNo"]?.ToString() ?? string.Empty : string.Empty,
                            Latitude = cols.Contains("Latitude") && reader["Latitude"] != DBNull.Value ? Convert.ToDouble(reader["Latitude"]) : 0,
                            Longitude = cols.Contains("Longitude") && reader["Longitude"] != DBNull.Value ? Convert.ToDouble(reader["Longitude"]) : 0,
                            Location = cols.Contains("Location") ? reader["Location"]?.ToString() ?? string.Empty : string.Empty,
                            LocationType = cols.Contains("Locationtype") ? reader["Locationtype"]?.ToString() ?? string.Empty : string.Empty,
                            LocationTime = cols.Contains("LocationTime") ? reader["LocationTime"]?.ToString() ?? string.Empty : string.Empty,
                            TripDate = cols.Contains("TripDate") ? reader["TripDate"]?.ToString() ?? string.Empty : string.Empty,
                            EventDateTime = eventDt
                        });
                    }
                }

                var punchInCount = items.Count(x => string.Equals(x.LocationType, "PunchIn", StringComparison.OrdinalIgnoreCase));
                var punchOutCount = items.Count(x => string.Equals(x.LocationType, "PunchOut", StringComparison.OrdinalIgnoreCase));

                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = new LiveLocationMapResponseDto
                {
                    Items = items,
                    TotalCount = items.Count,
                    PunchInCount = punchInCount,
                    PunchOutCount = punchOutCount,
                    GoogleApiKey = Helpers.GoogleApiKey ?? string.Empty
                };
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
    }
}
