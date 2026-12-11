using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;
using System.Collections.Concurrent;
using System.Data;
using System.Data.SqlClient;
using System.Globalization;
using System.Net;

namespace FieldForceWeb.API.Controllers.Report
{
    public class MapRouteUserDto
    {
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string PersonalMobileNo { get; set; } = string.Empty;
    }

    public class MapRouteRequestDto
    {
        public int UserId { get; set; }
        public string? StartDate { get; set; }
        public string? EndDate { get; set; }
    }

    public class MapRoutePointDto
    {
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string LocationType { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string Location { get; set; } = string.Empty;
        public string LocationTime { get; set; } = string.Empty;
        public string TripDate { get; set; } = string.Empty;
        public DateTime? EventDateTime { get; set; }
        public string Title { get; set; } = string.Empty;
        public double MapKM { get; set; }
        public double ReadingKM { get; set; }
    }

    public class MapRouteDaySummaryDto
    {
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string PersonalMobileNo { get; set; } = string.Empty;
        public string AttendanceStatus { get; set; } = string.Empty;
        public string WorkingHours { get; set; } = string.Empty;
        public string TravelTime { get; set; } = string.Empty;
        public double MapKM { get; set; }
        public double ReadingKM { get; set; }
        public int VisitCount { get; set; }
        public int InquiryCount { get; set; }
        public int OrderCount { get; set; }
        public int StartMeterReading { get; set; }
        public int EndMeterReading { get; set; }
        public string StartMeterReadingPhoto { get; set; } = string.Empty;
        public string EndMeterReadingPhoto { get; set; } = string.Empty;
        public string PhoneModelNo { get; set; } = string.Empty;
        public string LastBatteryPercentage { get; set; } = string.Empty;
        public string IMEINumber { get; set; } = string.Empty;
        public string PhoneBrandName { get; set; } = string.Empty;
        public string PhoneOSVersion { get; set; } = string.Empty;
    }

    public class LatLngDto
    {
        public double Lat { get; set; }
        public double Lng { get; set; }
    }

    public class DirectionsRouteRequestDto
    {
        public List<LatLngDto> Points { get; set; } = new();
    }

    [Authorize]
    public class MapRouteController : BaseController
    {
        private static readonly HttpClient _routeHttpClient = CreateRouteHttpClient();
        private static readonly ConcurrentDictionary<string, List<LatLngDto>> _routeCache = new(StringComparer.Ordinal);

        private static HttpClient CreateRouteHttpClient()
        {
            var client = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };
            client.DefaultRequestHeaders.UserAgent.ParseAdd("EthicsFieldForce/1.0");
            return client;
        }
        public MapRouteController(IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
        }

        [HttpGet]
        [Route("api/MapRoute/GetUsers")]
        public IActionResult GetUsers([FromQuery] int userId = 0)
        {
            var statusCode = new StatusCode();
            try
            {
                var users = new List<MapRouteUserDto>();
                using (var conn = new SqlConnection(Helpers.ConnectionString))
                using (var cmd = new SqlCommand("dbo.spUsersMap_ListAll", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@pUserId", userId);

                    conn.Open();
                    using var reader = cmd.ExecuteReader();
                    var cols = GetColumnSet(reader);
                    while (reader.Read())
                    {
                        users.Add(new MapRouteUserDto
                        {
                            UserId = ReadInt(reader, cols, "UserId"),
                            UserName = ReadString(reader, cols, "UserName"),
                            PersonalMobileNo = ReadString(reader, cols, "PersonalMobileNo")
                        });
                    }
                }

                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = users;
                statusCode.Message = users.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound;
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
        [Route("api/MapRoute/MapRouteListGet")]
        public IActionResult MapRouteListGet([FromBody] MapRouteRequestDto request)
        {
            var statusCode = new StatusCode();
            try
            {
                var startDate = ParseDateOrToday(request?.StartDate);
                var endDate = ParseDateOrToday(request?.EndDate, startDate);
                var points = new List<MapRoutePointDto>();

                using (var conn = new SqlConnection(Helpers.ConnectionString))
                using (var cmd = new SqlCommand("dbo.spMapRoute_ListAll", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@pUserId", request?.UserId ?? 0);
                    cmd.Parameters.AddWithValue("@pStartDate", startDate);
                    cmd.Parameters.AddWithValue("@pEndDate", endDate);

                    conn.Open();
                    using var reader = cmd.ExecuteReader();
                    var cols = GetColumnSet(reader);
                    while (reader.Read())
                    {
                        var locationType = ReadString(reader, cols, "Locationtype", "LocationType");
                        points.Add(new MapRoutePointDto
                        {
                            UserId = ReadInt(reader, cols, "UserId"),
                            UserName = ReadString(reader, cols, "UserName"),
                            LocationType = locationType,
                            Latitude = ReadDouble(reader, cols, "Latitude"),
                            Longitude = ReadDouble(reader, cols, "Longitude"),
                            Location = ReadString(reader, cols, "Location"),
                            LocationTime = ReadString(reader, cols, "LocationTime"),
                            TripDate = ReadString(reader, cols, "TripDate"),
                            EventDateTime = ReadNullableDateTime(reader, cols, "EventDateTime", "MCreateDateTime", "CreateDateTime"),
                            Title = ReadString(reader, cols, "Title") is { Length: > 0 } title ? title : locationType,
                            MapKM = ReadDouble(reader, cols, "MapKM", "MAPKM"),
                            ReadingKM = ReadDouble(reader, cols, "ReadingKM")
                        });
                    }
                }

                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = points;
                statusCode.Message = points.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound;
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
        [Route("api/MapRoute/MapRouteDaySummaryGet")]
        public IActionResult MapRouteDaySummaryGet([FromBody] MapRouteRequestDto request)
        {
            var statusCode = new StatusCode();
            try
            {
                var startDate = ParseDateOrToday(request?.StartDate);
                var endDate = ParseDateOrToday(request?.EndDate, startDate);
                MapRouteDaySummaryDto? summary = null;

                using (var conn = new SqlConnection(Helpers.ConnectionString))
                using (var cmd = new SqlCommand("dbo.spMapRouteUserDetailsDaySummary", conn))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@pUserId", request?.UserId ?? 0);
                    cmd.Parameters.AddWithValue("@pStartDate", startDate);
                    cmd.Parameters.AddWithValue("@pEndDate", endDate);

                    conn.Open();
                    using var reader = cmd.ExecuteReader();
                    var cols = GetColumnSet(reader);
                    if (reader.Read())
                    {
                        summary = new MapRouteDaySummaryDto
                        {
                            UserId = ReadInt(reader, cols, "UserId") is var uid && uid > 0 ? uid : (request?.UserId ?? 0),
                            UserName = ReadString(reader, cols, "UserName"),
                            PersonalMobileNo = ReadString(reader, cols, "PersonalMobileNo"),
                            AttendanceStatus = ReadString(reader, cols, "AttendanceStatus"),
                            WorkingHours = ReadString(reader, cols, "WorkingHours", "AttendanceHours"),
                            TravelTime = ReadString(reader, cols, "TravelTime"),
                            MapKM = ReadDouble(reader, cols, "MapKM", "MapKilometer"),
                            ReadingKM = ReadDouble(reader, cols, "ReadingKM", "ReadingKilometer"),
                            VisitCount = ReadInt(reader, cols, "VisitCount"),
                            InquiryCount = ReadInt(reader, cols, "InquiryCount"),
                            OrderCount = ReadInt(reader, cols, "OrderCount"),
                            StartMeterReading = ReadInt(reader, cols, "StartMeterReading", "StartReading"),
                            EndMeterReading = ReadInt(reader, cols, "EndMeterReading", "EndReading"),
                            StartMeterReadingPhoto = ReadString(reader, cols, "StartMeterReadingPhoto", "StartReadingPhoto"),
                            EndMeterReadingPhoto = ReadString(reader, cols, "EndMeterReadingPhoto", "EndReadingPhoto"),
                            PhoneModelNo = ReadString(reader, cols, "PhoneModelNo"),
                            LastBatteryPercentage = ReadString(reader, cols, "LastBatteryPercentage"),
                            IMEINumber = ReadString(reader, cols, "IMEINumber"),
                            PhoneBrandName = ReadString(reader, cols, "PhoneBrandName"),
                            PhoneOSVersion = ReadString(reader, cols, "PhoneOSVersion")
                        };
                    }
                }

                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = summary;
                statusCode.Message = summary != null ? MessageResources.DataFound : MessageResources.DataNotFound;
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
        [Route("api/MapRoute/GetGoogleApiKey")]
        public IActionResult GetGoogleApiKey()
        {
            var statusCode = new StatusCode
            {
                Code = (int)HttpStatusCode.OK,
                Data = Helpers.GoogleApiKey ?? string.Empty,
                Message = MessageResources.DataFound
            };
            return Ok(statusCode);
        }

        [HttpPost]
        [Route("api/MapRoute/GetDirectionsRoute")]
        public async Task<IActionResult> GetDirectionsRoute([FromBody] DirectionsRouteRequestDto? request)
        {
            var raw = request?.Points ?? new List<LatLngDto>();
            var unique = new List<LatLngDto>();
            foreach (var p in raw)
            {
                if (p.Lat == 0 && p.Lng == 0) continue;
                if (unique.Count == 0 || unique[^1].Lat != p.Lat || unique[^1].Lng != p.Lng)
                {
                    unique.Add(p);
                }
            }

            if (unique.Count < 2)
            {
                return Ok(new StatusCode { Code = (int)HttpStatusCode.OK, Data = unique, Message = MessageResources.DataFound });
            }

            var cacheKey = string.Join(";", unique.Select(p => $"{p.Lat.ToString("0.#####", CultureInfo.InvariantCulture)},{p.Lng.ToString("0.#####", CultureInfo.InvariantCulture)}"));
            if (_routeCache.TryGetValue(cacheKey, out var cached))
            {
                return Ok(new StatusCode { Code = (int)HttpStatusCode.OK, Data = cached, Message = MessageResources.DataFound });
            }

            var roadPath = new List<LatLngDto>();
            var apiKey = (Helpers.GoogleApiKey ?? string.Empty).Trim();
            const int chunkSize = 25;

            for (int i = 0; i < unique.Count - 1; i += chunkSize - 1)
            {
                var seg = unique.Skip(i).Take(chunkSize).ToList();
                if (seg.Count < 2) break;

                List<LatLngDto>? segRoute = null;

                // 1. Try Google Directions REST API on .NET backend
                if (!string.IsNullOrEmpty(apiKey))
                {
                    segRoute = await TryGoogleDirectionsAsync(seg, apiKey);
                }

                // 2. Fallback to OSRM driving route on .NET backend
                if (segRoute == null || segRoute.Count < 2)
                {
                    segRoute = await TryOsrmDirectionsAsync(seg);
                }

                roadPath.AddRange(segRoute ?? seg);
            }

            if (roadPath.Count > 1)
            {
                _routeCache[cacheKey] = roadPath;
            }

            return Ok(new StatusCode
            {
                Code = (int)HttpStatusCode.OK,
                Data = roadPath.Count > 1 ? roadPath : unique,
                Message = MessageResources.DataFound
            });
        }

        private static async Task<List<LatLngDto>?> TryGoogleDirectionsAsync(List<LatLngDto> seg, string apiKey)
        {
            try
            {
                static string Fmt(LatLngDto p) =>
                    $"{p.Lat.ToString("0.######", CultureInfo.InvariantCulture)},{p.Lng.ToString("0.######", CultureInfo.InvariantCulture)}";

                var origin = Fmt(seg[0]);
                var dest = Fmt(seg[^1]);
                var waypoints = seg.Count > 2
                    ? "&waypoints=" + Uri.EscapeDataString(string.Join("|", seg.Skip(1).Take(seg.Count - 2).Select(Fmt)))
                    : string.Empty;

                var url = $"https://maps.googleapis.com/maps/api/directions/json?origin={Uri.EscapeDataString(origin)}&destination={Uri.EscapeDataString(dest)}{waypoints}&mode=driving&key={Uri.EscapeDataString(apiKey)}";
                var json = await _routeHttpClient.GetStringAsync(url);
                var obj = JObject.Parse(json);
                if (!string.Equals(obj["status"]?.ToString(), "OK", StringComparison.OrdinalIgnoreCase))
                {
                    return null;
                }
                var encoded = obj["routes"]?[0]?["overview_polyline"]?["points"]?.ToString();
                return string.IsNullOrEmpty(encoded) ? null : DecodePolyline(encoded);
            }
            catch
            {
                return null;
            }
        }

        private static async Task<List<LatLngDto>?> TryOsrmDirectionsAsync(List<LatLngDto> seg)
        {
            try
            {
                var coords = string.Join(";", seg.Select(p =>
                    $"{p.Lng.ToString("0.######", CultureInfo.InvariantCulture)},{p.Lat.ToString("0.######", CultureInfo.InvariantCulture)}"));
                var url = $"https://router.project-osrm.org/route/v1/driving/{coords}?overview=full&geometries=geojson";
                var json = await _routeHttpClient.GetStringAsync(url);
                var obj = JObject.Parse(json);
                if (!string.Equals(obj["code"]?.ToString(), "Ok", StringComparison.OrdinalIgnoreCase))
                {
                    return null;
                }
                var pts = obj["routes"]?[0]?["geometry"]?["coordinates"] as JArray;
                if (pts == null || pts.Count < 2) return null;

                var list = new List<LatLngDto>(pts.Count);
                foreach (var c in pts)
                {
                    if (c is JArray pair && pair.Count >= 2)
                    {
                        list.Add(new LatLngDto
                        {
                            Lng = pair[0]!.Value<double>(),
                            Lat = pair[1]!.Value<double>(),
                        });
                    }
                }
                return list.Count > 1 ? list : null;
            }
            catch
            {
                return null;
            }
        }

        private static List<LatLngDto> DecodePolyline(string encoded)
        {
            var poly = new List<LatLngDto>();
            int index = 0, len = encoded.Length;
            int lat = 0, lng = 0;

            while (index < len)
            {
                int b, shift = 0, result = 0;
                do
                {
                    b = encoded[index++] - 63;
                    result |= (b & 0x1f) << shift;
                    shift += 5;
                } while (b >= 0x20 && index < len);
                lat += (result & 1) != 0 ? ~(result >> 1) : (result >> 1);

                shift = 0;
                result = 0;
                do
                {
                    b = encoded[index++] - 63;
                    result |= (b & 0x1f) << shift;
                    shift += 5;
                } while (b >= 0x20 && index < len);
                lng += (result & 1) != 0 ? ~(result >> 1) : (result >> 1);

                poly.Add(new LatLngDto { Lat = lat / 1e5, Lng = lng / 1e5 });
            }
            return poly;
        }

        private static HashSet<string> GetColumnSet(IDataRecord reader) =>
            Enumerable.Range(0, reader.FieldCount)
                .Select(reader.GetName)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

        private static string ReadString(IDataRecord reader, HashSet<string> cols, params string[] names)
        {
            foreach (var name in names)
            {
                if (cols.Contains(name))
                    return reader[name]?.ToString()?.Trim() ?? string.Empty;
            }
            return string.Empty;
        }

        private static int ReadInt(IDataRecord reader, HashSet<string> cols, params string[] names)
        {
            foreach (var name in names)
            {
                if (cols.Contains(name) && reader[name] != DBNull.Value)
                    return Convert.ToInt32(reader[name]);
            }
            return 0;
        }

        private static double ReadDouble(IDataRecord reader, HashSet<string> cols, params string[] names)
        {
            foreach (var name in names)
            {
                if (cols.Contains(name) && reader[name] != DBNull.Value)
                    return Convert.ToDouble(reader[name]);
            }
            return 0;
        }

        private static DateTime? ReadNullableDateTime(IDataRecord reader, HashSet<string> cols, params string[] names)
        {
            foreach (var name in names)
            {
                if (cols.Contains(name) && reader[name] != DBNull.Value)
                    return Convert.ToDateTime(reader[name]);
            }
            return null;
        }

        private static DateTime ParseDateOrToday(string? value, DateTime? fallback = null)
        {
            if (!string.IsNullOrWhiteSpace(value) && DateTime.TryParse(value, out var parsed))
            {
                return parsed.Date;
            }
            return (fallback ?? DateTime.Today).Date;
        }
    }
}
