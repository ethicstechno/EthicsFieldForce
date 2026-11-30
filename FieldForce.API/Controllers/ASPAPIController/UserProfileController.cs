using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.ProjectMaster;
using FieldForceWeb.BLL.UserManagement;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.MoreOption;
using FieldForceWeb.Model.ProjectMaster;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Diagnostics.Metrics;
using System.Net;
using City = FieldForceWeb.Model.ASPAPIController.City;
using Country = FieldForceWeb.Model.ASPAPIController.Country;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;
using State = FieldForceWeb.Model.ASPAPIController.State;
using Zone = FieldForceWeb.Model.ASPAPIController.Zone;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class UserProfileController : BaseController
    {
        BLLAPILoginDetails bllAPILoginDetails;
        BLLUserProfile bLLUserProfile;
        BLLCity bLLCity;

        #region Constructor
        public UserProfileController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllAPILoginDetails = new BLLAPILoginDetails();
            bLLUserProfile = new BLLUserProfile();
            bLLCity = new BLLCity();
        }
        #endregion

        [HttpPost]
        [Route("api/UserProfile/CheckUserMobileDevice")]
        public UserProfile CheckUserMobileDevice([FromBody] UserProfile userProfile)
        {
            if (userProfile == null)
            {
                userProfile = new UserProfile();
            }
            DataAccess da = new DataAccess();
            string[] array = new string[8];

            array[0] = "spUsers_CheckIMEINumber";
            array[1] = "@pUserId~" + userProfile.UserId;
            array[2] = "@pIMEINumber~" + userProfile.IMEINumber;
            array[3] = "@pPhoneModelNo~" + userProfile.PhoneModelNo;
            array[4] = "@pPhoneBrandName~" + userProfile.PhoneBrandName;
            array[5] = "@pPhoneOSVersion~" + userProfile.PhoneOSVersion;
            array[6] = "@pBatteryPercentage~" + userProfile.BatteryPercentage;
            if (!(string.IsNullOrEmpty(userProfile.DeviceToken)) && (userProfile.DeviceToken).ToLower() != "string")
            {
                array[7] = "@pDeviceToken~" + userProfile.DeviceToken;
            }
            else
            {
                array[7] = "@pDeviceToken~" + "";
            }

            DataTable dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    userProfile.Success = true;
                    userProfile.ReturnMessage = "Valid user!";
                }
                else
                {
                    userProfile.Success = false;
                    userProfile.ReturnMessage = "This device is not registered!";
                }
            }
            return userProfile;
        }

        [HttpPost]
        [Route("api/UserProfile/GetUserProfile")]
        public UserProfile GetUserProfile([FromBody] UserProfile userProfile)
        {
            if (userProfile == null)
            {
                userProfile = new UserProfile();
            }
            DataAccess da = new DataAccess();
            string[] array = new string[2];

            array[0] = "spUsers_ListAll";
            array[1] = "@pUserId~" + userProfile.UserId;
            DataTable dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    userProfile.Success = true;
                    userProfile.ReturnMessage = "Valid user!";
                    userProfile.Photo = dtData.Rows[0]["Photo"].ToString();
                    userProfile.FirstName = dtData.Rows[0]["FirstName"].ToString();
                    userProfile.MiddleName = dtData.Rows[0]["MiddleName"].ToString();
                    userProfile.LastName = dtData.Rows[0]["LastName"].ToString();
                    userProfile.PersonalEmailId = dtData.Rows[0]["PersonalEmailId"].ToString();
                    userProfile.PersonalMobileNo = dtData.Rows[0]["PersonalMobileNo"].ToString();
                    userProfile.CountryId = dtData.Rows[0]["CountryId"].ToString();
                    userProfile.CountryName = dtData.Rows[0]["CountryName"].ToString();
                    userProfile.StateId = dtData.Rows[0]["StateId"].ToString();
                    userProfile.StateName = dtData.Rows[0]["StateName"].ToString();
                    userProfile.ZoneId = dtData.Rows[0]["ZoneId"].ToString();
                    userProfile.ZoneName = dtData.Rows[0]["ZoneName"].ToString();
                    userProfile.CityId = dtData.Rows[0]["CityId"].ToString();
                    userProfile.CityName = dtData.Rows[0]["CityName"].ToString();
                    userProfile.PinCode = dtData.Rows[0]["PinCode"].ToString();
                    userProfile.Address = dtData.Rows[0]["Address"].ToString();
                    userProfile.IsActive = Convert.ToBoolean(dtData.Rows[0]["IsActive"]);
                    userProfile.CreateDateTime = dtData.Rows[0]["CreateDateTime"].ToString().ToDateYYYYMMDDHHmm();
                }
                else
                {
                    userProfile.Success = false;//Khushalbhai Siddhantar
                    userProfile.ReturnMessage = "Not a valid user!";
                }
            }
            return userProfile;
        }

        [HttpPost]
        [Route("api/UserProfile/UpdateUserProfile")]
        public UserProfile UpdateUserProfile([FromBody] UserProfile userProfile)
        {
            if (userProfile == null)
            {
                userProfile = new UserProfile();
            }
            //string folderPath = GetUserProfilePhotoPath(userProfile.Photo);
            string expenseDocumentPath = string.Empty;
            if (userProfile != null && userProfile.Photo != null)
            {
                if (userProfile.Photo != "")
                {
                    if (userProfile.Photo.Contains("UserPhotos"))
                    {
                        expenseDocumentPath = userProfile.Photo;
                    }
                    else
                    {
                        expenseDocumentPath = GetUserProfilePhotoPath(userProfile.Photo);
                    }
                }
            }

            string folderPath = userProfile.Photo == "" ? "" : expenseDocumentPath;
            userProfile.Photo = folderPath;
            DataAccess da = new DataAccess();
            string[] array = new string[16];

            array[0] = "spUsers_UpdateFromApp";
            array[1] = "@pUserId~" + userProfile.UserId;
            array[2] = "@pFirstName~" + userProfile.FirstName;
            array[3] = "@pMiddleName~" + userProfile.MiddleName;
            array[4] = "@pLastName~" + userProfile.LastName;
            array[5] = "@pCountryId~" + userProfile.CountryId;
            array[6] = "@pStateId~" + userProfile.StateId;
            array[7] = "@pZoneId~" + userProfile.ZoneId;
            array[8] = "@pCityId~" + userProfile.CityId;
            array[9] = "@pPinCode~" + userProfile.PinCode;
            array[10] = "@pAddress~" + userProfile.Address;
            array[11] = "@pPersonalEmailID~" + userProfile.PersonalEmailId;
            array[12] = "@pPersonalMobileNo~" + userProfile.PersonalMobileNo;
            array[13] = "@pIsActive~1";
            array[14] = "@pUpdateBy~" + userProfile.UserId;
            array[15] = "@pPhoto~" + userProfile.Photo;
            //array[13] = "@pPassword~" + userProfile.Password;
            string result = da.ExcNonQuery(ref array, false);
            if (result.Length > 0)
            {
                if (result.Contains("S :"))
                {
                    userProfile.Success = true;
                    userProfile.ReturnMessage = "Profile updates successfully!";
                    userProfile.UserName = userProfile.FirstName + " " + userProfile.LastName;
                }
                else
                {
                    userProfile.Success = false;
                    userProfile.ReturnMessage = result;
                }
            }
            return userProfile;
        }

        [HttpPost]
        [Route("api/UserProfile/GetCountryList")]
        public List<Country> GetCountryList([FromBody] Country country)
        {
            if (country == null)
            {
                country = new Country();
            }
            List<Country> myCountryList = new List<Country>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();

            string[] array = new string[2];
            array[0] = "spCountryMaster_ListAll";
            array[1] = "@pCountryId~0";

            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        Country oCountry = new Country();
                        oCountry.CountryId = Convert.ToInt64(dtData.Rows[i]["CountryId"].ToString());
                        oCountry.CountryName = dtData.Rows[i]["CountryName"].ToString();
                        myCountryList.Add(oCountry);
                    }
                }

            }
            return myCountryList;
        }

        [HttpPost]
        [Route("api/UserProfile/GetStateList")]
        public List<State> GetStateList([FromBody] State state)
        {
            if (state == null)
            {
                state = new Model.ASPAPIController.State();
            }
            List<State> myStateList = new List<State>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();

            string[] array = new string[3];
            array[0] = "spStateMaster_ListAll";
            array[1] = "@pCountryID~" + state.CountryId;
            array[2] = "@pStateID~0";

            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        State oState = new State();
                        oState.CountryId = Convert.ToInt64(dtData.Rows[i]["CountryId"].ToString());
                        oState.StateId = Convert.ToInt64(dtData.Rows[i]["StateId"].ToString());
                        oState.StateName = dtData.Rows[i]["StateName"].ToString();
                        myStateList.Add(oState);
                    }
                }

            }
            return myStateList;
        }

        [HttpPost]
        [Route("api/UserProfile/GetCityList")]
        public List<City> GetCityList([FromBody] City city)
        {
            if (city == null)
            {
                city = new City();
            }
            List<City> myCityList = new List<City>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();

            string[] array = new string[3];
            array[0] = "spCityMaster_ListAll";
            array[1] = "@pCityID~0";
            array[2] = "@pStateID~" + city.StateId;

            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        City oCity = new City();
                        oCity.StateId = Convert.ToInt64(dtData.Rows[i]["StateId"].ToString());
                        oCity.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
                        oCity.CityName = dtData.Rows[i]["CityName"].ToString();
                        myCityList.Add(oCity);
                    }
                }

            }
            return myCityList;
        }

        [HttpPost]
        [Route("api/UserProfile/GetCityListPageNoWise")]
        public List<TourPlanCity> GetCityListPageNoWise([FromBody] CityNamePageNoWise model)
        {
            if (model == null)
            {
                model = new CityNamePageNoWise();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(model);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/UserProfile/GetCityListPageNoWise");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                List<TourPlanCity> lstCityList = new List<TourPlanCity>();
                var result = bLLCity.CitySearchListPageNoWiseGet(model);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    lstCityList = (result.Data as List<TourPlanCity>);
                }
                return lstCityList;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<TourPlanCity>());
        }

        [HttpPost]
        [Route("api/UserProfile/GetZoneList")]
        public List<Zone> GetZoneList([FromBody] Zone country)
        {
            if (country == null)
            {
                country = new Zone();
            }
            List<Zone> myZoneList = new List<Zone>();
            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[2];
            array[0] = "spZoneMaster_ListAll";
            array[1] = "@pZoneId~0";
            dtData = da.getListAllData(array);
            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        Zone oZone = new Zone();
                        oZone.ZoneId = Convert.ToInt64(dtData.Rows[i]["ZoneId"].ToString());
                        oZone.ZoneName = dtData.Rows[i]["ZoneName"].ToString();
                        myZoneList.Add(oZone);
                    }
                }

            }
            return myZoneList;
        }

        [HttpPost]
        [Route("api/UserProfile/GetUserList")]
        public List<User> GetUserList([FromBody] User country)
        {
            if (country == null)
            {
                country = new User();
            }
            List<User> myUserList = new List<User>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();

            string[] array = new string[2];
            array[0] = "spUsers_ListAll";
            array[1] = "@pUserId~0";

            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        User oUser = new User();
                        oUser.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
                        oUser.UserName = dtData.Rows[i]["UserName"].ToString();
                        oUser.Email = dtData.Columns.Contains("PersonalEmailId") ? dtData.Rows[i]["PersonalEmailId"]?.ToString() ?? "" : "";
                        oUser.MobileNo = dtData.Columns.Contains("PersonalMobileNo") ? dtData.Rows[i]["PersonalMobileNo"]?.ToString() ?? "" : "";
                        oUser.RoleName = dtData.Columns.Contains("RoleName") ? dtData.Rows[i]["RoleName"]?.ToString() ?? "" : "";
                        oUser.IsActive = dtData.Columns.Contains("IsActive") && dtData.Rows[i]["IsActive"] != DBNull.Value && Convert.ToBoolean(dtData.Rows[i]["IsActive"]);
                        oUser.DataStatus = dtData.Columns.Contains("DataStatus") ? dtData.Rows[i]["DataStatus"]?.ToString() ?? "" : "";
                        myUserList.Add(oUser);
                    }
                }

            }
            return myUserList;
        }

        [HttpPost]
        [Route("api/UserProfile/GetSubOrdinateUserList")]
        public List<User> GetSubOrdinateUserList([FromBody] User user)
        {
            if (user == null)
            {
                user = new User();
            }
            List<User> myUserList = new List<User>();

            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(user);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetSubOrdinateUserList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var result = bLLUserProfile.GetSubOrdinateUserList(user);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<User>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<User>());
        }


        #region "Public/Private Functions"
        private string GetUserProfilePhotoPath(string userPhotoBaseString)
        {
            string userPhotoPath = "";
            try
            {
                var myfilename = string.Format(@"{0}", Guid.NewGuid());
                userPhotoPath = Helpers.UserPhotoPath + myfilename + ".jpeg";                
                //Helpers.UserPhotoPath + myfilename + ".jpeg"; //WebConfigurationManager.AppSettings["UserPhotoPath"] + myfilename + ".jpeg";
                //string filepath = userPhotoPath + "/" + myfilename + ".jpeg";
                string filepath = Helpers.UserPhotoPath + myfilename + ".jpeg";
                //     = Helpers.UserPhotos + myfilename + ".jpeg";//HttpContext.Current.Server.MapPath("~/UserPhotos/" + myfilename + ".jpeg");
                userPhotoPath = userPhotoPath.Replace(@"wwwroot/", "");
                if (userPhotoBaseString == "" || userPhotoBaseString.ToLower() == "string")
                {
                    userPhotoPath = "";
                }
                else
                {
                    var bytess = Convert.FromBase64String(userPhotoBaseString);
                    using (var imageFile = new FileStream(filepath, FileMode.Create))
                    {
                        imageFile.Write(bytess, 0, bytess.Length);
                        imageFile.Flush();
                    }
                }

                //var myfilename = string.Format(@"{0}", Guid.NewGuid());
                //userPhotoPath = WebConfigurationManager.AppSettings["UserPhotoPath"] + myfilename + ".jpeg";
                //string filepath = userPhotoPath + "/" + myfilename + ".jpeg";
                //var bytess = Convert.FromBase64String(userPhotoBaseString);
                //using (var imageFile = new FileStream(filepath, FileMode.Create))
                //{
                //    imageFile.Write(bytess, 0, bytess.Length);
                //    imageFile.Flush();
                //}
            }
            catch (Exception ex)
            {
                userPhotoPath = "";
            }
            return userPhotoPath;

        }
        #endregion
    }
}
