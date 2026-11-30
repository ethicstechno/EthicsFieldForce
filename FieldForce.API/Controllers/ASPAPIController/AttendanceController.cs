using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Globalization;
using System.Net;
using System.Text;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class AttendanceController : BaseController
    {
        #region Private Variable

        BLLAttendance bllAttendance;
        BLLAPILoginDetails bllAPILoginDetails;
        BLLNotification bllNotification;
        private readonly FirebaseMessagingService _firebaseMessagingService;
        #endregion

        #region Constructor
        public AttendanceController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllAttendance = new BLLAttendance();
            bllAPILoginDetails = new BLLAPILoginDetails();
            bllNotification = new BLLNotification();
            _firebaseMessagingService = new FirebaseMessagingService(hostingEnvironment);
        }
        #endregion

        [HttpPost]
        [Route("api/Attendance/GetTodayAttendance")]
        public List<Attendence> GetTodayAttendance([FromBody] GetTodayAttendance clockIn)
        {
            if (clockIn == null)
            {
                clockIn = new GetTodayAttendance();
            }
            List<Attendence> myAttendanceList = new List<Attendence>();            
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(clockIn);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/GetTodayAttendance");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                clockIn.CreateDateTime = clockIn.CreateDateTime.ToDateConvertYYYYMMDDHHmmss();
                var result = bllAttendance.GetTodayAttendance(clockIn);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Attendence>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Attendence>());

        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[3];

        //    array[0] = "spUserAttendance_GetByUserId";
        //    array[1] = "@pUserId~" + clockIn.UserId;
        //    if (clockIn.CreateDateTime.ToString() == "1/1/0001 12:00:00 AM")
        //    {
        //        array[2] = "@pCreateDate~" + DBNull.Value;
        //    }
        //    else
        //    {
        //        array[2] = "@pCreateDate~" + clockIn.CreateDateTime.ToDateYYYYMMDD();//.ToShortDateString();
        //    }


        //    DataTable dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        StringBuilder json = new StringBuilder();
        //        if (dtData.Rows.Count > 0)
        //        {
        //            //json = "{";
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Attendence myAttendence = new Attendence();
        //                myAttendence.AttendanceId = Convert.ToInt64(dtData.Rows[i]["AttendanceId"].ToString());
        //                myAttendence.PunchInLatitude = float.Parse(dtData.Rows[i]["PunchInLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);// (float)dtData.Rows[i]["FromPlaceLatitude"];
        //                myAttendence.PunchInLongitude = float.Parse(dtData.Rows[i]["PunchInLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myAttendence.PunchInDate = dtData.Rows[i]["PunchInDate"].ToString();
        //                myAttendence.PunchInDateTime = dtData.Rows[i]["PunchInDateTime"].ToString();
        //                myAttendence.AttendanceStatus = dtData.Rows[i]["AttendanceStatus"].ToString();
        //                myAttendence.PunchOutDateTime = dtData.Rows[i]["PunchOutDateTime"].ToString();
        //                myAttendence.PunchOutLatitude = float.Parse(dtData.Rows[i]["PunchOutLatitude"].ToString());
        //                myAttendence.PunchOutLongitude = float.Parse(dtData.Rows[i]["PunchOutLongitude"].ToString());
        //                myAttendence.PunchInLocation = dtData.Rows[i]["PunchInLocation"].ToString();
        //                myAttendence.PunchOutLocation = dtData.Rows[i]["PunchOutLocation"].ToString();
        //                myAttendence.PunchInTime = dtData.Rows[i]["PunchInTime"].ToString();
        //                myAttendence.PunchOutTime = dtData.Rows[i]["PunchOutTime"].ToString();
        //                myAttendanceList.Add(myAttendence);

        //            }
        //        }
        //        else
        //        {
        //            return myAttendanceList;
        //        }
        //    }
        //    return myAttendanceList;
        //}

        [HttpPost]
        [Route("api/Attendance/GetCurrentMonthAttendance")]
        public List<Attendence> GetCurrentMonthAttendance([FromBody] GetCurrentMonthAttendance clockIn)
        {
            if (clockIn == null)
            {
                clockIn = new GetCurrentMonthAttendance();
            }
            List<Attendence> myAttendanceList = new List<Attendence>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(clockIn);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/GetCurrentMonthAttendance");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                clockIn.StartDate = clockIn.StartDate.ToDateConvertYYYYMMDD();
                clockIn.EndDate = clockIn.EndDate.ToDateConvertYYYYMMDD();
                var result = bllAttendance.GetCurrentMonthAttendance(clockIn);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Attendence>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Attendence>());

        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[4];

        //    array[0] = "spUserAttendance_GetByCurrentMonth";
        //    array[1] = "@pUserId~" + clockIn.UserId;
        //    array[2] = "@pStartDate~" + clockIn.StartDate.ToDateYYYYMMDD();
        //    array[3] = "@pEndDate~" + clockIn.EndDate.ToDateYYYYMMDD();
        //    DataTable dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        string json = "";
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Attendence myAttendence = new Attendence();
        //                myAttendence.AttendanceId = Convert.ToInt64(dtData.Rows[i]["AttendanceId"].ToString());
        //                myAttendence.PunchInLatitude = float.Parse(dtData.Rows[i]["PunchInLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);// (float)dtData.Rows[i]["FromPlaceLatitude"];
        //                myAttendence.PunchInLongitude = float.Parse(dtData.Rows[i]["PunchInLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myAttendence.PunchInDate = dtData.Rows[i]["PunchInDate"].ToString();
        //                myAttendence.AttendanceStatus = dtData.Rows[i]["AttendanceStatus"].ToString();
        //                myAttendence.PunchInTime = dtData.Rows[i]["PunchInTime"].ToString();
        //                myAttendence.PunchOutLatitude = float.Parse(dtData.Rows[i]["PunchOutLatitude"].ToString());
        //                myAttendence.PunchOutLongitude = float.Parse(dtData.Rows[i]["PunchOutLongitude"].ToString());
        //                myAttendence.PunchInLocation = dtData.Rows[i]["PunchInLocation"].ToString();
        //                myAttendence.PunchOutLocation = dtData.Rows[i]["PunchOutLocation"].ToString();
        //                myAttendence.PunchOutTime = dtData.Rows[i]["PunchOutTime"].ToString();
        //                myAttendence.LastSyncLocation = dtData.Rows[i]["LastSyncLocation"].ToString();
        //                myAttendence.LastSyncDateTime = dtData.Rows[i]["LastSyncDateTime"].ToString();
        //                myAttendanceList.Add(myAttendence);
        //            }
        //        }
        //        else
        //        {
        //            return myAttendanceList;
        //        }
        //    }
        //    return myAttendanceList;
        //}

        [HttpPost]
        [Route("api/Attendance/GetDatewiseAttendance")]
        public List<Attendence> GetDatewiseAttendance([FromBody] GetDatewiseAttendance clockIn)
        {
            if (clockIn == null)
            {
                clockIn = new GetDatewiseAttendance();
            }
            List<Attendence> myAttendanceList = new List<Attendence>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(clockIn);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/GetDatewiseAttendance");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                clockIn.StartDate = clockIn.StartDate.ToDateConvertYYYYMMDD();
                clockIn.EndDate = clockIn.EndDate.ToDateConvertYYYYMMDD();
                var result = bllAttendance.GetDatewiseAttendance(clockIn);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Attendence>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Attendence>());
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[5];

        //    array[0] = "spUserAttendance_GetByCurrentMonth";
        //    array[1] = "@pAttendanceId~" + clockIn.AttendanceId;
        //    array[2] = "@pUserId~" + clockIn.UserId;
        //    array[3] = "@pStartDate~" + clockIn.StartDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    array[4] = "@pEndDate~" + clockIn.EndDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    DataTable dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Attendence myAttendence = new Attendence();
        //                myAttendence.AttendanceId = Convert.ToInt64(dtData.Rows[i]["AttendanceId"].ToString());
        //                myAttendence.PunchInLatitude = float.Parse(dtData.Rows[i]["PunchInLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);// (float)dtData.Rows[i]["FromPlaceLatitude"];
        //                myAttendence.PunchInLongitude = float.Parse(dtData.Rows[i]["PunchInLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myAttendence.PunchInDate = dtData.Rows[i]["PunchInDate"].ToString();
        //                myAttendence.AttendanceStatus = dtData.Rows[i]["AttendanceStatus"].ToString();
        //                myAttendence.PunchInTime = dtData.Rows[i]["PunchInTime"].ToString();
        //                myAttendence.PunchOutLatitude = float.Parse(dtData.Rows[i]["PunchOutLatitude"].ToString());
        //                myAttendence.PunchOutLongitude = float.Parse(dtData.Rows[i]["PunchOutLongitude"].ToString());
        //                myAttendence.PunchInLocation = dtData.Rows[i]["PunchInLocation"].ToString();
        //                myAttendence.PunchOutLocation = dtData.Rows[i]["PunchOutLocation"].ToString();
        //                myAttendence.PunchOutTime = dtData.Rows[i]["PunchOutTime"].ToString();
        //                myAttendence.LastSyncLocation = dtData.Rows[i]["LastSyncLocation"].ToString();
        //                myAttendence.LastSyncDateTime = dtData.Rows[i]["LastSyncDateTime"].ToString();
        //                myAttendanceList.Add(myAttendence);
        //            }
        //        }
        //        else
        //        {
        //            return myAttendanceList;
        //        }
        //    }
        //    return myAttendanceList;
        //}

        [HttpPost]
        [Route("api/Attendance/ClockIn")]
        public ClockInUpdate ClockIn([FromBody] ClockInUpdate clockIn)
        {
            if (clockIn == null)
            {
                clockIn = new ClockInUpdate();
            }
            ClockInUpdate myClockIn = new ClockInUpdate();
            clockIn.AttendanceId = 0;
            clockIn.IsActive = true;
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(clockIn);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/ClockIn");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                clockIn.IsActive = true;
                StatusCode result = bllAttendance.ClockIn(clockIn);
                if (result != null && result.Data != null)
                {
                    return (result.Data as ClockInUpdate);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return clockIn;
        }

        //    if (Convert.ToInt64(clockIn.UserId) == 0)
        //    {
        //        clockIn.Success = false;
        //        clockIn.ReturnMessage = "You are not a valid user";
        //        return clockIn;
        //    }
        //    DataAccess da = new DataAccess();
        //    string[] array = new string[10];

        //    array[0] = "spAttendenceClockIn_Add";
        //    array[1] = "@pAttendanceId~0";
        //    array[2] = "@pUserId~" + clockIn.UserId;
        //    array[3] = "@pPunchInLatitude~" + clockIn.PunchInLatitude;
        //    array[4] = "@pPunchInLongitude~" + clockIn.PunchInLongitude;
        //    array[5] = "@pPunchInLocation~" + clockIn.PunchInLocation;
        //    array[6] = "@pRemarks~" + clockIn.Remarks;
        //    array[7] = "@pIsActive~1";
        //    array[8] = "@pCreateBy~" + clockIn.UserId;
        //    array[9] = "@pMapKMFromHQ~" + clockIn.MapKMFromHQ;


        //    string result = da.ExcNonQuery(ref array, true);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            clockIn.AttendanceId = Convert.ToInt64(array[1]);
        //            clockIn.IsActive = true;
        //            clockIn.Success = true;
        //            clockIn.ReturnMessage = "Data Processed Succesfully.";
        //        }
        //        else
        //        {
        //            clockIn.AttendanceId = 0;
        //            clockIn.IsActive = false;
        //            clockIn.Success = false;
        //            clockIn.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return clockIn;
        //}

        [HttpPost]
        [Route("api/Attendance/ClockOut")]
        public ClockOutPayLoad ClockOut([FromBody] ClockOutPayLoad clockOut)
        {
            if (clockOut == null)
            {
                clockOut = new ClockOutPayLoad();
            }
            clockOut.IsActive = true;
            
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(clockOut);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/ClockOut");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllAttendance.ClockOut(clockOut);
                if (result != null && result.Data != null)
                {
                    return (result.Data as ClockOutPayLoad);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return clockOut;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[9];
        //    array[0] = "spAttendenceClockOut_Add";
        //    array[1] = "@pAttendanceId~" + clockOut.AttendanceId;
        //    array[2] = "@pUserId~" + clockOut.UserId;
        //    array[3] = "@pPunchOutLatitude~" + clockOut.PunchOutLatitude;
        //    array[4] = "@pPunchOutLongitude~" + clockOut.PunchOutLongitude;
        //    array[5] = "@pPunchOutLocation~" + clockOut.PunchOutLocation;
        //    array[6] = "@pRemarks~" + clockOut.Remarks;
        //    array[7] = "@pIsActive~1";
        //    array[8] = "@pUpdateBy~" + clockOut.UpdateBy;

        //    string result = da.ExcNonQuery(ref array, false);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            clockOut.Success = true;
        //            clockOut.ReturnMessage = "Data Processed Succesfully.";
        //        }
        //        else
        //        {
        //            clockOut.Success = false;
        //            clockOut.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return clockOut;
        //}

        #region "User Attendance Location"
        [HttpPost]
        [Route("api/Attendance/SendUserLocation")]
        public UserLocationSet SendUserLocation([FromBody] UserLocationSet userLocation)
        {
            if (userLocation == null)
            {
                userLocation = new UserLocationSet();
            }            
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(userLocation);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/SendUserLocation");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllAttendance.SendUserLocation(userLocation);
                if (result != null && result.Data != null)
                {
                    return (result.Data as UserLocationSet);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return userLocation;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[7];

        //    array[0] = "spUserAttendanceLocation_Add";
        //    array[1] = "@pAttendanceLocationId~0";
        //    array[2] = "@pUserId~" + userLocation.UserId;
        //    array[3] = "@pAttendanceId~" + userLocation.AttendanceId;
        //    array[4] = "@pLatitude~" + userLocation.Latitude;
        //    array[5] = "@pLongitude~" + userLocation.Longitude;
        //    array[6] = "@pLocation~" + userLocation.Location;
        //    string result = da.ExcNonQuery(ref array, false);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            userLocation.ReturnMessage = "Location Added Successfully.";
        //        }
        //        else
        //        {
        //            userLocation.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return userLocation;
        //}

        [HttpPost]
        [Route("api/Attendance/GetUserLocationList")]
        public List<UserLocation> GetUserLocationList([FromBody] UserLocationGet userLocation)
        {
            if (userLocation == null)
            {
                userLocation = new UserLocationGet();
            }
            List<UserLocation> myUserLocationList = new List<UserLocation>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(userLocation);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/GetUserLocationList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                userLocation.FromDate = userLocation.FromDate.ToDateConvertYYYYMMDD();
                userLocation.ToDate = userLocation.ToDate.ToDateConvertYYYYMMDD();
                var result = bllAttendance.GetUserLocationList(userLocation);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<UserLocation>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<UserLocation>());
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[6];

        //    array[0] = "spUserAttendanceLocation_ListAll";
        //    array[1] = "@pAttendanceLocationId~" + userLocation.AttendanceLocationId;
        //    array[2] = "@pUserId~" + userLocation.UserId;
        //    array[3] = "@pAttendanceId~" + userLocation.AttendanceId;
        //    array[4] = "@pStartDate~" + userLocation.FromDate.ToDateYYYYMMDD();//.ToShortDateString();
        //    array[5] = "@pEndDate~" + userLocation.ToDate.ToDateYYYYMMDD();//.ToShortDateString();
        //    DataTable dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                UserLocation myUserLocation = new UserLocation();
        //                myUserLocation.AttendanceLocationId = Convert.ToInt64(dtData.Rows[i]["AttendanceLocationId"].ToString());
        //                myUserLocation.AttendanceId = Convert.ToInt64(dtData.Rows[i]["AttendanceId"].ToString());
        //                myUserLocation.UserId = Convert.ToInt64(dtData.Rows[i]["CreateBy"].ToString());
        //                myUserLocation.UserName = dtData.Rows[i]["UserName"].ToString();
        //                myUserLocation.Latitude = float.Parse(dtData.Rows[i]["Latitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);// (float)dtData.Rows[i]["FromPlaceLatitude"];
        //                myUserLocation.Longitude = float.Parse(dtData.Rows[i]["Longitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myUserLocation.CreateDateTime = ((dtData.Rows[i]["CreateDateTime"].ToString()).ToDateYYYYMMDDHHmm());
        //                myUserLocation.LocationTime = dtData.Rows[i]["LocationTime"].ToString();
        //                myUserLocation.Location = dtData.Rows[i]["Location"].ToString();
        //                myUserLocationList.Add(myUserLocation);
        //            }
        //        }
        //    }

        //    return myUserLocationList;
        //}

        [HttpPost]
        [Route("api/Attendance/GetUserLocationListById")]
        public List<UserLocation> GetUserLocationListById([FromBody] UserLocationUserWiseGet userLocation)
        {
            if (userLocation == null)
            {
                userLocation = new UserLocationUserWiseGet();
            }
            List<UserLocation> myUserLocationList = new List<UserLocation>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(userLocation);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/GetUserLocationListById");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllAttendance.GetUserLocationListById(userLocation);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<UserLocation>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<UserLocation>());
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[2];
        //    array[0] = "spUserAttendanceLocation_ListAll";
        //    array[1] = "@pAttendanceId~" + userLocation.AttendanceId;
        //    DataTable dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                UserLocation myUserLocation = new UserLocation();
        //                myUserLocation.AttendanceLocationId = Convert.ToInt64(dtData.Rows[i]["AttendanceLocationId"].ToString());
        //                myUserLocation.AttendanceId = Convert.ToInt64(dtData.Rows[i]["AttendanceId"].ToString());
        //                myUserLocation.UserId = Convert.ToInt64(dtData.Rows[i]["CreateBy"].ToString());
        //                myUserLocation.UserName = dtData.Rows[i]["UserName"].ToString();
        //                myUserLocation.Latitude = float.Parse(dtData.Rows[i]["Latitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);// (float)dtData.Rows[i]["FromPlaceLatitude"];
        //                myUserLocation.Longitude = float.Parse(dtData.Rows[i]["Longitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myUserLocation.CreateDateTime = dtData.Rows[i]["CreateDateTime"].ToString().ToDateYYYYMMDDHHmm();
        //                myUserLocation.LocationTime = dtData.Rows[i]["LocationTime"].ToString();
        //                myUserLocation.Location = dtData.Rows[i]["Location"].ToString();
        //                myUserLocationList.Add(myUserLocation);
        //            }
        //        }
        //    }

        //    return myUserLocationList;
        //}
        #endregion

        [HttpPost]
        [Route("api/Attendance/LeaveApplicationGet")]
        public List<LeaveApplication> GetLeaveApplication([FromBody] LeaveApplicationListAll leaveApplication)
        {
            if (leaveApplication == null)
            {
                leaveApplication = new LeaveApplicationListAll();
            }
            List<LeaveApplication> myLeaveApplicationList = new List<LeaveApplication>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(leaveApplication);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/LeaveApplicationGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                leaveApplication.FromDate = leaveApplication.FromDate.ToDateConvertYYYYMMDD();
                leaveApplication.ToDate = leaveApplication.ToDate.ToDateConvertYYYYMMDD();
                var result = bllAttendance.GetLeaveApplication(leaveApplication);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<LeaveApplication>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<LeaveApplication>());

        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();
        //    string[] array = new string[6];

        //    array[0] = "spLeaveApplication_ListAll";
        //    array[1] = "@pLeaveApplicationId~";
        //    array[2] = "@pUserId~" + leaveApplication.UserId;
        //    array[3] = "@pLeaveApprovalStatus~" + leaveApplication.LeaveApprovalStatus;
        //    array[4] = "@pStartDate~" + leaveApplication.FromDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    array[5] = "@pEndDate~" + leaveApplication.ToDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                LeaveApplication oLeaveApplication = new LeaveApplication();
        //                oLeaveApplication.LeaveApplicationId = Convert.ToInt64(dtData.Rows[i]["LeaveApplicationId"].ToString());
        //                oLeaveApplication.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                oLeaveApplication.UserName = dtData.Rows[i]["UserName"].ToString();
        //                oLeaveApplication.LeaveApplicationDate = dtData.Rows[i]["LeaveApplicationDate"].ToString();
        //                oLeaveApplication.LeaveCategoryMasterId = Convert.ToInt64(dtData.Rows[i]["LeaveCategoryMasterId"].ToString());
        //                oLeaveApplication.LeaveCategoryName = dtData.Rows[i]["LeaveCategoryName"].ToString();
        //                oLeaveApplication.LeaveFromDate = dtData.Rows[i]["LeaveFromDate"].ToString().ToDateYYYYMMDD();
        //                oLeaveApplication.LeaveToDate = dtData.Rows[i]["LeaveToDate"].ToString();
        //                oLeaveApplication.TotalLeaveDays = float.Parse(dtData.Rows[i]["TotalLeaveDays"].ToString());
        //                oLeaveApplication.IsHalfDayLeave = bool.Parse(dtData.Rows[i]["IsHalfDayLeave"].ToString());
        //                oLeaveApplication.LeaveReason = dtData.Rows[i]["LeaveReason"].ToString();
        //                oLeaveApplication.ReportingToUserId = Convert.ToInt64(dtData.Rows[i]["ReportingToUserId"].ToString());
        //                oLeaveApplication.ReportingToUserName = dtData.Rows[i]["ReportingToUserName"].ToString();
        //                oLeaveApplication.CreateDateTime = dtData.Rows[i]["CreateDateTime"].ToString().ToDateYYYYMMDDHHmm();
        //                oLeaveApplication.LeaveApprovalStatus = Convert.ToInt64(dtData.Rows[i]["LeaveApprovalStatus"].ToString());
        //                oLeaveApplication.LeaveApprovalStatusName = dtData.Rows[i]["LeaveApprovalStatusName"].ToString();
        //                oLeaveApplication.LeaveApprovalDateTime = dtData.Rows[i]["LeaveApprovalDateTime"].ToString();
        //                oLeaveApplication.LeaveApprovalRemarks = dtData.Rows[i]["LeaveApprovalRemarks"].ToString();
        //                myLeaveApplicationList.Add(oLeaveApplication);
        //            }
        //        }

        //    }
        //    return myLeaveApplicationList;
        //}



        [HttpPost]
        [Route("api/Attendance/LeaveApplicationAddUpdate")]
        public LeaveApplicationAddUpdate LeaveApplicationAdd([FromBody] LeaveApplicationAddUpdate leaveApplication)
        {
            if (leaveApplication == null)
            {
                leaveApplication = new LeaveApplicationAddUpdate();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(leaveApplication);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/LeaveApplicationAddUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                leaveApplication.LeaveApplicationDate = leaveApplication.LeaveApplicationDate.ToDateConvertYYYYMMDD();
                leaveApplication.LeaveFromDate = leaveApplication.LeaveFromDate.ToDateConvertYYYYMMDD();
                leaveApplication.LeaveToDate = leaveApplication.LeaveToDate.ToDateConvertYYYYMMDD();
                StatusCode result = bllAttendance.LeaveApplicationAdd(leaveApplication);
                if (result != null && result.Data != null)
                {
                    return (result.Data as LeaveApplicationAddUpdate);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return leaveApplication;

        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[9];
        //    array[0] = "spLeaveApplication_AddUpdate";
        //    array[1] = "@pLeaveApplicationId~" + leaveApplication.LeaveApplicationId;
        //    array[2] = "@pUserId~" + leaveApplication.UserId;
        //    array[3] = "@pLeaveApplicationDate~" + leaveApplication.LeaveApplicationDate;
        //    array[4] = "@pLeaveCategoryMasterId~" + leaveApplication.LeaveCategoryMasterId;
        //    array[5] = "@pLeaveFromDate~" + leaveApplication.LeaveFromDate.ToDateYYYYMMDD();
        //    array[6] = "@pLeaveToDate~" + leaveApplication.LeaveToDate;
        //    array[7] = "@pIsHalfDayLeave~" + leaveApplication.IsHalfDayLeave;
        //    array[8] = "@pLeaveReason~" + leaveApplication.LeaveReason;


        //    string result = da.ExcNonQuery(ref array, false);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            leaveApplication.Success = true;
        //            leaveApplication.ReturnMessage = "Leave application add or update successfully!";

        //        }
        //        else
        //        {
        //            leaveApplication.Success = false;
        //            leaveApplication.ReturnMessage = result;

        //        }
        //    }
        //    return leaveApplication;
        //}

        [HttpPost]
        [Route("api/Attendance/LeaveApplicationDelete")]
        public LeaveApplicationDelete LeaveApplicationDelete([FromBody] LeaveApplicationDelete leaveApplication)
        {
            if (leaveApplication == null)
            {
                leaveApplication = new LeaveApplicationDelete();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(leaveApplication);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/LeaveApplicationDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllAttendance.LeaveApplicationDelete(leaveApplication);
                if (result != null && result.Data != null)
                {
                    return (result.Data as LeaveApplicationDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return leaveApplication;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[3];
        //    array[0] = "spLeaveApplication_Delete";
        //    array[1] = "@pLeaveApplicationId~" + leaveApplication.LeaveApplicationId;
        //    array[2] = "@pUserId~" + leaveApplication.UserId;
        //    string result = da.ExcNonQuery(ref array, false);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            leaveApplication.Success = true;
        //            leaveApplication.ReturnMessage = "Leave application deleted succesfully.";
        //        }
        //        else
        //        {
        //            leaveApplication.Success = false;
        //            leaveApplication.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return leaveApplication;
        //}


        [HttpPost]
        [Route("api/Attendance/LeaveTypeGet")]
        public List<LeaveType> GetLeaveTypeList([FromBody] FixedPayloadUserId leaveType)
        {
            if (leaveType == null)
            {
                leaveType = new FixedPayloadUserId();
            }
            List<LeaveType> myLeaveTypeList = new List<LeaveType>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(leaveType);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/LeaveTypeGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllAttendance.GetLeaveTypeList(leaveType);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<LeaveType>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<LeaveType>());

        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[2];
        //    array[0] = "spLeaveType_ListAll";
        //    array[1] = "@pUserId~" + leaveType.UserId;

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                LeaveType oLeaveType = new LeaveType();
        //                oLeaveType.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                oLeaveType.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oLeaveType.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                oLeaveType.LeaveBalance = float.Parse(dtData.Rows[i]["LeaveBalance"].ToString());
        //                myLeaveTypeList.Add(oLeaveType);
        //            }
        //        }

        //    }
        //    return myLeaveTypeList;
        //}


        [HttpPost]
        [Route("api/Attendance/LeaveApprovalPendingGet")]
        public List<LeaveApplication> LeaveApprovalPendingGet([FromBody] FixedPayloadUserId leaveApplication)
        {
            if (leaveApplication == null)
            {
                leaveApplication = new FixedPayloadUserId();
            }
            List<LeaveApplication> myLeaveApplicationList = new List<LeaveApplication>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(leaveApplication);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/LeaveApprovalPendingGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllAttendance.LeaveApprovalPendingGet(leaveApplication);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<LeaveApplication>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<LeaveApplication>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();
        //    string[] array = new string[2];

        //    array[0] = "spLeaveApprovalPendingGet";
        //    array[1] = "@pUserId~" + leaveApplication.UserId;

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                LeaveApplication oLeaveApplication = new LeaveApplication();
        //                oLeaveApplication.LeaveApplicationId = Convert.ToInt64(dtData.Rows[i]["LeaveApplicationId"].ToString());
        //                oLeaveApplication.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                oLeaveApplication.UserName = dtData.Rows[i]["UserName"].ToString();
        //                oLeaveApplication.LeaveApplicationDate = dtData.Rows[i]["LeaveApplicationDate"].ToString();
        //                oLeaveApplication.LeaveCategoryMasterId = Convert.ToInt64(dtData.Rows[i]["LeaveCategoryMasterId"].ToString());
        //                oLeaveApplication.LeaveCategoryName = dtData.Rows[i]["LeaveCategoryName"].ToString();
        //                oLeaveApplication.LeaveFromDate = dtData.Rows[i]["LeaveFromDate"].ToString().ToDateYYYYMMDD();
        //                oLeaveApplication.LeaveToDate = dtData.Rows[i]["LeaveToDate"].ToString();
        //                oLeaveApplication.TotalLeaveDays = float.Parse(dtData.Rows[i]["TotalLeaveDays"].ToString());
        //                oLeaveApplication.IsHalfDayLeave = bool.Parse(dtData.Rows[i]["IsHalfDayLeave"].ToString());
        //                oLeaveApplication.LeaveReason = dtData.Rows[i]["LeaveReason"].ToString();
        //                oLeaveApplication.ReportingToUserId = Convert.ToInt64(dtData.Rows[i]["ReportingToUserId"].ToString());
        //                oLeaveApplication.ReportingToUserName = dtData.Rows[i]["ReportingToUserName"].ToString();
        //                oLeaveApplication.CreateDateTime = dtData.Rows[i]["CreateDateTime"].ToString().ToDateYYYYMMDDHHmm();
        //                oLeaveApplication.LeaveApprovalStatus = Convert.ToInt64(dtData.Rows[i]["LeaveApprovalStatus"].ToString());
        //                oLeaveApplication.LeaveApprovalStatusName = dtData.Rows[i]["LeaveApprovalStatusName"].ToString();
        //                oLeaveApplication.LeaveApprovalDateTime = dtData.Rows[i]["LeaveApprovalDateTime"].ToString();
        //                oLeaveApplication.LeaveApprovalRemarks = dtData.Rows[i]["LeaveApprovalRemarks"].ToString();
        //                myLeaveApplicationList.Add(oLeaveApplication);
        //            }
        //        }

        //    }
        //    return myLeaveApplicationList;
        //}


        [HttpPost]
        [Route("api/Attendance/LeaveApplicationApproval")]
        public LeaveApplicationApproval LeaveApplicationApproval([FromBody] LeaveApplicationApproval leaveApplication)
        {
            if (leaveApplication == null)
            {
                leaveApplication = new LeaveApplicationApproval();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(leaveApplication);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/LeaveApplicationApproval");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllAttendance.LeaveApplicationApproval(leaveApplication);
                if (result != null && result.Data != null)
                {
                    return (result.Data as LeaveApplicationApproval);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return leaveApplication;

        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[5];
        //    array[0] = "spLeaveApplication_Approval";
        //    array[1] = "@pUserId~" + leaveApplication.UserId;
        //    array[2] = "@pLeaveApplicationId~" + leaveApplication.LeaveApplicationId;
        //    array[3] = "@pLeaveApprovalStatus~" + leaveApplication.LeaveApprovalStatus;
        //    array[4] = "@pApprovalRemarks~" + leaveApplication.LeaveApprovalRemarks;
        //    string result = da.ExcNonQuery(ref array, false);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            leaveApplication.Success = true;
        //            leaveApplication.ReturnMessage = "Leave Application Approved Succesfully.";
        //        }
        //        else
        //        {
        //            leaveApplication.Success = false;
        //            leaveApplication.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return leaveApplication;
        //}

        [HttpPost]
        [Route("api/Attendance/GetUsersLastSyncLocation")]
        public List<UsersLastSyncLocation> GetUsersLastSyncLocation([FromBody] FixedPayloadUserId usersLastSyncLocation)
        {
            if (usersLastSyncLocation == null)
            {
                usersLastSyncLocation = new FixedPayloadUserId();
            }
            List<UsersLastSyncLocation> myLastSyncLocation = new List<UsersLastSyncLocation>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(usersLastSyncLocation);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/GetUsersLastSyncLocation");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var androidDeviceToken = new List<string>();
                FixedUserId useridPayload = new FixedUserId();
                useridPayload.UserId = 0;
                var result2 = bllNotification.UserNotificationGet(useridPayload, true);
                if (result2 != null && result2.Data != null)
                {
                    List<Notification> lstNotification = new List<Notification>();
                    lstNotification = result2.Data as List<Notification>;
                    for (int row = 0; row < lstNotification.Count; row++)
                    {
                        try
                        {
                            SendNotification(lstNotification[row]);
                        }
                        catch (Exception ex)
                        {
                            ExceptionLog.WriteErrorLog(ex);
                        }
                    }

                }
                var result = bllAttendance.GetUsersLastSyncLocation(usersLastSyncLocation);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<UsersLastSyncLocation>);
                }

            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<UsersLastSyncLocation>());
        }

        public async Task<IActionResult> SendNotification(Notification lstNotification)
        {
            var response = await _firebaseMessagingService.SendNotificationAsync(
                               lstNotification.DeviceToken, lstNotification.NotificationTitle, lstNotification.NotificationMessage
                           );

            if (response == null)
            {
                bllNotification.FirebaseAPIStatusRevisedUpdate(lstNotification.NotificationDetailsId);
            }

            return Ok(new { MessageId = response });
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[2];

        //    array[0] = "spUsers_GetLastSyncLocation";
        //    array[1] = "@pUserId~" + usersLastSyncLocation.UserId;
        //    DataTable dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        string json = "";
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                UsersLastSyncLocation myLastLocation = new UsersLastSyncLocation();
        //                myLastLocation.AttendanceId = Convert.ToInt64(dtData.Rows[i]["AttendanceId"].ToString());
        //                myLastLocation.TripId = Convert.ToInt64(dtData.Rows[i]["TripId"].ToString());
        //                myLastLocation.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                myLastLocation.LastSyncLatitude = float.Parse(dtData.Rows[i]["LastSyncLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myLastLocation.LastSyncLongitude = float.Parse(dtData.Rows[i]["LastSyncLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myLastLocation.LastSyncLocation = dtData.Rows[i]["LastSyncLocation"].ToString();
        //                myLastLocation.LastSyncDateTime = dtData.Rows[i]["LastSyncDateTime"].ToString();
        //                myLastLocation.AttendanceLocationInterval = Convert.ToInt64(dtData.Rows[i]["AttendanceLocationInterval"].ToString());
        //                myLastLocation.LastAttendanceLocationDateTime = dtData.Rows[i]["LastAttendanceLocationDateTime"].ToString();
        //                myLastLocation.TripLocationInterval = Convert.ToInt64(dtData.Rows[i]["TripLocationInterval"].ToString());
        //                myLastLocation.LastTripLocationDateTime = dtData.Rows[i]["LastTripLocationDateTime"].ToString();
        //                myLastLocation.SaveIntervalWiseLocation = Convert.ToBoolean(dtData.Rows[0]["SaveIntervalWiseLocation"]);
        //                myLastLocation.StopBackgroundService = Convert.ToBoolean(dtData.Rows[0]["StopBackgroundService"]);
        //                myLastSyncLocation.Add(myLastLocation);
        //            }
        //        }
        //        else
        //        {
        //            return myLastSyncLocation;
        //        }
        //    }
        //    return myLastSyncLocation;
        //}

        [HttpPost]
        [Route("api/Attendance/GetLeaveApplicationEntryList")]
        public List<LeaveApplicationEntryList> GetLeaveApplicationEntryList([FromBody] LeaveApplicationEntryGets leaveApplication)
        {
            if (leaveApplication == null)
            {
                leaveApplication = new LeaveApplicationEntryGets();
            }

            List<LeaveApplicationEntryList> myleaveApplicationList = new List<LeaveApplicationEntryList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(leaveApplication);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/GetLeaveApplicationEntryList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                leaveApplication.FromDate = leaveApplication.FromDate.ToDateConvertYYYYMMDD();
                leaveApplication.ToDate = leaveApplication.ToDate.ToDateConvertYYYYMMDD();
                var result = bllAttendance.GetLeaveApplicationEntryList(leaveApplication);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<LeaveApplicationEntryList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<LeaveApplicationEntryList>());
        }

        [HttpPost]
        [Route("api/Attendance/GetLeaveApplicationEntryDetails")]
        public List<LeaveApplication> GetLeaveApplicationEntryDetails([FromBody] LeaveApplicationEntryDetailsGets leaveApplication)
        {
            if (leaveApplication == null)
            {
                leaveApplication = new LeaveApplicationEntryDetailsGets();
            }

            List<LeaveApplication> myLeaveApplicationList = new List<LeaveApplication>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(leaveApplication);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Attendance/GetLeaveApplicationEntryDetails");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var result = bllAttendance.GetLeaveApplicationEntryDetails(leaveApplication);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<LeaveApplication>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<LeaveApplication>());
        }

    }
}
