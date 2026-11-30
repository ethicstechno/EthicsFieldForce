using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.Helper;
using Microsoft.AspNetCore.Mvc;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;
using FieldForceWeb.Model.ASPAPIController;
using System.Data;
using System.Globalization;
using System.Reflection;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class ValuesController : BaseController
    {
        #region Constructor
        public ValuesController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
        }
        #endregion

        // GET api/values
        public IEnumerable<string> Get()
        {
            return new string[] { "value1", "value2" };
        }

        // GET api/values/5
        public string Get(int id)
        {
            return "value";
        }

        // POST api/values
        [HttpPost]
        [Route("api/values/AuthenticateUser")]
        public FieldForceWeb.Model.ASPAPIController.Login AuthenticateUser([FromBody] FieldForceWeb.Model.ASPAPIController.Login login)
        {
            if (login == null)
            {
                login = new FieldForceWeb.Model.ASPAPIController.Login();
            }
            DataAccess da = new DataAccess();
            string[] array = new string[4];

            array[0] = "spUsers_Verify";
            array[1] = "@pPersonalMobileNo~" + login.MobileNo;
            array[2] = "@pPassword~" + login.Password;
            array[3] = "@pVersion~" + login.Version;

            DataTable dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    login.Success = true;
                    login.ReturnMessage = "Valid Login";
                    login.GoogleApiKey = dtData.Rows[0]["GoogleApiKey"].ToString();
                    login.HQLatitude = float.Parse(dtData.Rows[0]["HQLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
                    login.HQLongitude = float.Parse(dtData.Rows[0]["HQLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
                    login.AttendanceId = Convert.ToInt64(dtData.Rows[0]["AttendanceId"]);
                    if (Convert.ToInt64(dtData.Rows[0]["AttendanceId"]) > 0)
                    {
                        login.TodayClockInDone = true;
                    }
                    else
                    {
                        login.TodayClockInDone = false;
                    }
                    if (dtData.Rows[0]["PunchOutDateTime"] == null || dtData.Rows[0]["PunchOutDateTime"].ToString() == "")
                    {
                        login.TodayClockOutDone = false;
                    }
                    else
                    {
                        login.TodayClockOutDone = true;
                    }
                    login.EmailId = dtData.Rows[0]["CompanyEmailId"].ToString();
                    login.UserName = dtData.Rows[0]["UserName"].ToString();
                    login.UserPhoto = dtData.Rows[0]["UserPhoto"].ToString();
                    login.UserId = Convert.ToInt64(dtData.Rows[0]["UserId"]);
                    login.ReportingToUserId = Convert.ToInt64(dtData.Rows[0]["ReportingToUserId"]);
                    login.ReportingToUserName = dtData.Rows[0]["ReportingToUserName"].ToString();

                    if (Convert.ToInt64(dtData.Rows[0]["TripId"]) > 0)
                    {
                        login.LastTripEnded = false;
                        login.TripId = Convert.ToInt64(dtData.Rows[0]["TripId"]);
                    }
                    else
                    {
                        login.LastTripEnded = true;
                        login.TripId = 0;
                    }
                    login.LastLocationSyncDateTime = dtData.Rows[0]["LastLocationSyncDateTime"].ToString();
                    login.LastLoginDateTime = dtData.Rows[0]["LastLoginDateTime"].ToString();
                    login.SupportPhoneNo = dtData.Rows[0]["SupportPhoneNo"].ToString();
                    login.LocationUpdateInterval = Convert.ToInt16(dtData.Rows[0]["LocationUpdateInterval"]);
                    login.TripLocationUpdateInterval = Convert.ToInt16(dtData.Rows[0]["TripLocationUpdateInterval"]);
                    login.SaveIntervalWiseLocation = Convert.ToBoolean(dtData.Rows[0]["SaveIntervalWiseLocation"]);
                    login.Version = dtData.Rows[0]["Version"].ToString();
                    login.Password = Security.EncryptValue(login.Password.ToString());
                }
                else
                {
                    login.Success = false;
                    login.ReturnMessage = "Invalid Login";
                    login.EmailId = dtData.Rows[0]["CompanyEmailId"].ToString();
                    login.UserName = dtData.Rows[0]["UserName"].ToString();
                    login.UserPhoto = dtData.Rows[0]["UserPhoto"].ToString();
                    login.AttendanceId = Convert.ToInt64(dtData.Rows[0]["AttendanceId"]);
                    login.UserId = 0;
                    login.TodayClockInDone = false;
                    login.LastTripEnded = true;
                    login.TripId = 0;
                    login.LastLocationSyncDateTime = "";
                    login.LocationUpdateInterval = Convert.ToInt16(dtData.Rows[0]["LocationUpdateInterval"]);
                    login.SupportPhoneNo = "";
                    login.TripLocationUpdateInterval = Convert.ToInt16(dtData.Rows[0]["TripLocationUpdateInterval"]);
                    login.LastLoginDateTime = dtData.Rows[0]["LastLoginDateTime"].ToString();
                }
            }
            return login;
        }

        // POST api/values
        [HttpPost]
        [Route("api/values/ChangePassword")]
        public ChangePassword ChangePassword([FromBody] ChangePassword changePassword)
        {
            if (changePassword == null)
            {
                changePassword = new ChangePassword();
            }
            DataAccess da = new DataAccess();
            string[] array = new string[5];
            array[0] = "spUsers_Change_Password";
            array[1] = "@pUserID~" + changePassword.UserId;
            array[2] = "@pOldPassWord~" + changePassword.OldPassword;
            array[3] = "@pNewPassWord~" + changePassword.NewPassword;
            array[4] = "@pUpdateBy~" + changePassword.UserId;

            string result = da.ExcNonQuery(ref array, false);
            DataTable dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    changePassword.Success = true;
                    changePassword.ReturnMessage = "Password changed successfully!";

                }
                else
                {
                    changePassword.Success = false;
                    changePassword.ReturnMessage = "Invalid Login";
                }
            }
            return changePassword;
        }

        public void Put(int id, [FromBody] string value)
        {
        }

        // DELETE api/values/5
        public void Delete(int id)
        {
        }
    }
}
