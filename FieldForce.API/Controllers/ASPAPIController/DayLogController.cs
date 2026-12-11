using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;
using System.Collections.Concurrent;
using System.Data;
using System.Data.SqlClient;
using System.Globalization;
using System.Net;
using System.Text.RegularExpressions;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class DayLogController : BaseController
    {
        private readonly IHostingEnvironment _hostingEnvironment;
        private static readonly ConcurrentDictionary<string, string> _geoCache = new(StringComparer.Ordinal);
        private static readonly HttpClient _geoHttpClient = CreateGeoHttpClient();

        private static HttpClient CreateGeoHttpClient()
        {
            var client = new HttpClient { Timeout = TimeSpan.FromSeconds(5) };
            client.DefaultRequestHeaders.UserAgent.ParseAdd("EthicsFieldForce/1.0");
            return client;
        }

        private static async Task<string> ResolveAddressAsync(decimal? lat, decimal? lng, string? currentAddress)
        {
            var existing = (currentAddress ?? string.Empty).Trim();
            var isJustCoords = Regex.IsMatch(existing, @"^\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*$");
            if (!string.IsNullOrEmpty(existing) && !isJustCoords)
            {
                return existing;
            }
            if (!lat.HasValue || !lng.HasValue || (lat.Value == 0 && lng.Value == 0))
            {
                return existing;
            }

            var latStr = lat.Value.ToString("0.######", CultureInfo.InvariantCulture);
            var lngStr = lng.Value.ToString("0.######", CultureInfo.InvariantCulture);
            var cacheKey = $"{latStr},{lngStr}";
            if (_geoCache.TryGetValue(cacheKey, out var cached))
            {
                return cached;
            }

            try
            {
                var url = $"https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={Uri.EscapeDataString(latStr)}&lon={Uri.EscapeDataString(lngStr)}";
                var json = await _geoHttpClient.GetStringAsync(url);
                var obj = JObject.Parse(json);
                var displayName = obj["display_name"]?.ToString()?.Trim();
                if (!string.IsNullOrEmpty(displayName))
                {
                    _geoCache[cacheKey] = displayName;
                    return displayName;
                }
            }
            catch
            {
                // Fallback to existing coordinate string if external geocoding fails
            }

            return !string.IsNullOrEmpty(existing) ? existing : $"{latStr}, {lngStr}";
        }

        public DayLogController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            _hostingEnvironment = hostingEnvironment;
            Helpers.hostingEnvironment = hostingEnvironment;
        }

        public class DayLogRequest
        {
            public long DayLogId { get; set; }
            public long UserMasterId { get; set; }
            public string? LogDate { get; set; }
            public bool? IsDayEnd { get; set; }
            public DateTime? StartDateTime { get; set; }
            public decimal? StartGeoLatitude { get; set; }
            public decimal? StartGeoLongitude { get; set; }
            public string? StartGeoAddress { get; set; }
            public string? StartSelfiePhotoFilePath { get; set; }
            public long? TravelModeId { get; set; }
            public decimal? StartReading { get; set; }
            public string? StartReadingPhotoPath { get; set; }
            public string? StartRemarks { get; set; }
            public DateTime? EndDateTime { get; set; }
            public decimal? EndGeoLatitude { get; set; }
            public decimal? EndGeoLongitude { get; set; }
            public string? EndGeoAddress { get; set; }
            public string? EndSelfiePhotoFilePath { get; set; }
            public decimal? EndReading { get; set; }
            public string? EndReadingPhotoPath { get; set; }
            public string? EndRemarks { get; set; }
            public int? WorkingMinutes { get; set; }
            public decimal? TotalReadingDifferenceKM { get; set; }
            public decimal? TotalMapDistanceKM { get; set; }
            public long? ClientId { get; set; }
            public long? SourceFormId { get; set; }
            public bool IsActive { get; set; } = true;
            public bool IsDeleted { get; set; } = false;
            public long CreatedByUserMasterId { get; set; }
            public DateTime? CreatedDateTime { get; set; }
            public string? CreatedDeviceId { get; set; }
            public string? CreatedAppVersion { get; set; }
            public long? UpdatedByUserMasterId { get; set; }
            public DateTime? UpdatedDateTime { get; set; }
            public string? UpdatedDeviceId { get; set; }
            public string? UpdatedAppVersion { get; set; }
            public byte? DayStatus { get; set; }
        }

        [HttpPost]
        [Route("api/DayLog/insert-update")]
        public async Task<IActionResult> InsertUpdate([FromBody] DayLogRequest request)
        {
            if (request == null)
            {
                return Ok(new { code = 400, message = "Invalid request", data = 0 });
            }

            try
            {
                request.StartGeoAddress = await ResolveAddressAsync(
                    request.StartGeoLatitude,
                    request.StartGeoLongitude,
                    request.StartGeoAddress
                );
                if (request.IsDayEnd == true)
                {
                    request.EndGeoAddress = await ResolveAddressAsync(
                        request.EndGeoLatitude,
                        request.EndGeoLongitude,
                        request.EndGeoAddress
                    );
                }
                DateTime? parsedLogDate = null;
                if (!string.IsNullOrWhiteSpace(request.LogDate) && DateTime.TryParse(request.LogDate, out var dt))
                {
                    parsedLogDate = dt.Date;
                }

                using var conn = new SqlConnection(Helpers.ConnectionString);
                using var cmd = new SqlCommand("dbo.spDayLogInsertUpdate", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };

                cmd.Parameters.AddWithValue("@dayLogId", request.DayLogId);
                cmd.Parameters.AddWithValue("@userMasterId", request.UserMasterId);
                cmd.Parameters.AddWithValue("@logDate", (object?)parsedLogDate ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@isDayEnd", (object?)request.IsDayEnd ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@startDateTime", (object?)request.StartDateTime ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@startGeoLatitude", (object?)request.StartGeoLatitude ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@startGeoLongitude", (object?)request.StartGeoLongitude ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@startGeoAddress", (object?)request.StartGeoAddress ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@startSelfiePhotoFilePath", (object?)request.StartSelfiePhotoFilePath ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@travelModeId", (object?)request.TravelModeId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@startReading", (object?)request.StartReading ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@startReadingPhotoPath", (object?)request.StartReadingPhotoPath ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@startRemarks", (object?)request.StartRemarks ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@endDateTime", (object?)request.EndDateTime ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@endGeoLatitude", (object?)request.EndGeoLatitude ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@endGeoLongitude", (object?)request.EndGeoLongitude ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@endGeoAddress", (object?)request.EndGeoAddress ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@endSelfiePhotoFilePath", (object?)request.EndSelfiePhotoFilePath ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@endReading", (object?)request.EndReading ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@endReadingPhotoPath", (object?)request.EndReadingPhotoPath ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@endRemarks", (object?)request.EndRemarks ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@workingMinutes", (object?)request.WorkingMinutes ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@totalReadingDifferenceKM", (object?)request.TotalReadingDifferenceKM ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@totalMapDistanceKM", (object?)request.TotalMapDistanceKM ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@clientId", (object?)request.ClientId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@sourceFormId", (object?)request.SourceFormId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@isActive", request.IsActive);
                cmd.Parameters.AddWithValue("@isDeleted", request.IsDeleted);
                cmd.Parameters.AddWithValue("@createdByUserMasterId", request.CreatedByUserMasterId);
                cmd.Parameters.AddWithValue("@createdDateTime", (object?)request.CreatedDateTime ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@createdDeviceId", (object?)request.CreatedDeviceId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@createdAppVersion", (object?)request.CreatedAppVersion ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@updatedByUserMasterId", (object?)request.UpdatedByUserMasterId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@updatedDateTime", (object?)request.UpdatedDateTime ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@updatedDeviceId", (object?)request.UpdatedDeviceId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@updatedAppVersion", (object?)request.UpdatedAppVersion ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@dayStatus", (object?)request.DayStatus ?? DBNull.Value);

                var outParam = new SqlParameter("@returnValue", SqlDbType.Decimal)
                {
                    Precision = 18,
                    Scale = 0,
                    Direction = ParameterDirection.Output
                };
                cmd.Parameters.Add(outParam);

                conn.Open();
                cmd.ExecuteNonQuery();

                long savedId = outParam.Value != DBNull.Value ? Convert.ToInt64(outParam.Value) : 0;
                string msg = request.DayLogId <= 0
                    ? "Punched in successfully."
                    : (request.IsDayEnd == true ? "Punched out successfully." : "Day log updated successfully.");

                return Ok(new { code = 200, message = msg, data = savedId });
            }
            catch (SqlException sqlEx)
            {
                return Ok(new { code = 400, message = sqlEx.Message, data = 0 });
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return Ok(new { code = 500, message = ex.Message, data = 0 });
            }
        }

        [HttpGet]
        [Route("api/DayLog/today-status/{userMasterId}")]
        public IActionResult GetTodayStatus([FromRoute] long userMasterId, [FromQuery] string? date = null)
        {
            try
            {
                DateTime targetDate = DateTime.Today;
                if (!string.IsNullOrWhiteSpace(date) && DateTime.TryParse(date, out var parsed))
                {
                    targetDate = parsed.Date;
                }

                using var conn = new SqlConnection(Helpers.ConnectionString);
                using var cmd = new SqlCommand("dbo.spDayLogGetTodayStatus", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };
                cmd.Parameters.AddWithValue("@userMasterId", userMasterId);
                cmd.Parameters.AddWithValue("@logDate", targetDate);

                var dt = new DataTable();
                using var da = new SqlDataAdapter(cmd);
                da.Fill(dt);

                if (dt.Rows.Count == 0)
                {
                    return Ok(new
                    {
                        code = 200,
                        message = "Success",
                        data = new
                        {
                            hasPunchedIn = false,
                            isDayEnd = false,
                            dayLog = (object?)null
                        }
                    });
                }

                var row = dt.Rows[0];
                var dayLog = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase);
                foreach (DataColumn col in dt.Columns)
                {
                    var key = char.ToLowerInvariant(col.ColumnName[0]) + col.ColumnName.Substring(1);
                    dayLog[key] = row[col] == DBNull.Value ? null : row[col];
                }

                bool isDayEnd = row["IsDayEnd"] != DBNull.Value && Convert.ToBoolean(row["IsDayEnd"]);

                return Ok(new
                {
                    code = 200,
                    message = "Success",
                    data = new
                    {
                        hasPunchedIn = true,
                        isDayEnd,
                        dayLog
                    }
                });
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return Ok(new { code = 500, message = ex.Message, data = (object?)null });
            }
        }

        [HttpGet]
        [Route("api/DayLog/month-status/{userMasterId}")]
        public IActionResult GetMonthStatus([FromRoute] long userMasterId, [FromQuery] int year, [FromQuery] int month)
        {
            try
            {
                if (year <= 0) year = DateTime.Today.Year;
                if (month <= 0 || month > 12) month = DateTime.Today.Month;

                using var conn = new SqlConnection(Helpers.ConnectionString);
                using var cmd = new SqlCommand("dbo.spDayLogGetMonthStatus", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };
                cmd.Parameters.AddWithValue("@userMasterId", userMasterId);
                cmd.Parameters.AddWithValue("@year", year);
                cmd.Parameters.AddWithValue("@month", month);

                var dt = new DataTable();
                using var da = new SqlDataAdapter(cmd);
                da.Fill(dt);

                var list = new List<Dictionary<string, object?>>();
                foreach (DataRow row in dt.Rows)
                {
                    var dict = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase);
                    foreach (DataColumn col in dt.Columns)
                    {
                        var key = char.ToLowerInvariant(col.ColumnName[0]) + col.ColumnName.Substring(1);
                        dict[key] = row[col] == DBNull.Value ? null : row[col];
                    }
                    list.Add(dict);
                }

                return Ok(new { code = 200, message = "Success", data = list });
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return Ok(new { code = 500, message = ex.Message, data = Array.Empty<object>() });
            }
        }

        [HttpPost]
        [Route("api/DayLog/upload")]
        public async Task<IActionResult> Upload([FromQuery] long? formId = null, [FromQuery] long? dayLogId = null)
        {
            var files = Request.HasFormContentType ? Request.Form.Files : null;
            if (files == null || files.Count == 0)
            {
                return Ok(new { code = 400, message = "No files uploaded.", data = Array.Empty<object>() });
            }

            try
            {
                string webRoot = _hostingEnvironment.WebRootPath;
                if (string.IsNullOrWhiteSpace(webRoot))
                {
                    webRoot = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
                }
                string folder = Path.Combine(webRoot, "Uploads", "DayLog");
                Directory.CreateDirectory(folder);

                var uploaded = new List<object>();
                foreach (var file in files)
                {
                    if (file.Length <= 0) continue;
                    string ext = Path.GetExtension(file.FileName);
                    if (string.IsNullOrWhiteSpace(ext)) ext = ".jpg";
                    string fileName = $"daylog_{DateTime.Now:yyyyMMddHHmmssfff}_{Guid.NewGuid():N}{ext}";
                    string fullPath = Path.Combine(folder, fileName);

                    using (var stream = new FileStream(fullPath, FileMode.Create))
                    {
                        await file.CopyToAsync(stream);
                    }

                    string relUrl = $"/Uploads/DayLog/{fileName}";
                    uploaded.Add(new { id = fileName, url = relUrl });
                }

                return Ok(new { code = 200, message = "Uploaded successfully.", data = uploaded });
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return StatusCode(500, new { code = 500, message = ex.Message, data = Array.Empty<object>() });
            }
        }

        [HttpGet]
        [Route("api/DayLog/reverse-geocode")]
        public async Task<IActionResult> ReverseGeocode([FromQuery] decimal lat, [FromQuery] decimal lng)
        {
            var address = await ResolveAddressAsync(lat, lng, null);
            return Ok(new { code = 200, message = "Success", data = new { address } });
        }

        [HttpPost]
        [Route("api/DayLog/TravelModeSearch")]
        public IActionResult TravelModeSearch([FromBody] GetVehicleTypeList? request)
        {
            try
            {
                var bllTrip = new BLLTrip();
                var result = bllTrip.GetVehicleTypeList(request ?? new GetVehicleTypeList());
                if (result.Code == (int)HttpStatusCode.OK && result.Data is List<VehicleType> items)
                {
                    return Ok(new { code = 200, message = "Success", data = new { items } });
                }
                return Ok(new { code = 200, message = "Success", data = new { items = Array.Empty<object>() } });
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return Ok(new { code = 500, message = ex.Message, data = new { items = Array.Empty<object>() } });
            }
        }
    }
}
