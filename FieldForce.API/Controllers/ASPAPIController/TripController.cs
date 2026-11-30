using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Users;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Globalization;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class TripController : BaseController
    {
        #region Private Variable

        BLLTrip bllTrip;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public TripController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllTrip = new BLLTrip();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        [HttpPost]
        [Route("api/Trip/TripStart")]
        public TripStart TripStartAdd([FromBody] TripStart tripStart)
        {
            if (tripStart == null)
            {
                tripStart = new TripStart();
            }
            if (tripStart != null && tripStart.StartMeterReadingPhoto != null)
            {
                if (tripStart.StartMeterReadingPhoto != "")
                {
                    if (tripStart.StartMeterReadingPhoto.Contains("TripMeterReadingPhotoFiles"))
                    {
                        tripStart.StartMeterReadingPhoto = tripStart.StartMeterReadingPhoto;
                    }
                    else
                    {
                        tripStart.StartMeterReadingPhoto = GetMeterReadingPhotoPath(tripStart.StartMeterReadingPhoto);
                    }
                }
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(tripStart);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/TripStart");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {        

                StatusCode result = bllTrip.TripStartAdd(tripStart);
                if (result != null && result.Data != null)
                {
                    return (result.Data as TripStart);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return tripStart;
        }

        //    string meterReadingPhotoPath = GetMeterReadingPhotoPath(tripStart.StartMeterReadingPhoto);

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[16];
        //    array[0] = "spTripStart_Add";
        //    array[1] = "@pTripId~0";
        //    array[2] = "@pUserId~" + tripStart.UserId;
        //    array[3] = "@pVehicleTypeID~" + tripStart.VehicleTypeId;
        //    array[4] = "@pFromPlace~" + tripStart.FromPlace;
        //    array[5] = "@pFromPlaceLatitude~" + tripStart.FromPlaceLatitude;
        //    array[6] = "@pFromPlaceLongitude~" + tripStart.FromPlaceLongitude;
        //    array[7] = "@pStartMeterReading~" + tripStart.StartMeterReading;
        //    array[8] = "@pStartMeterReadingPhoto~" + meterReadingPhotoPath;
        //    array[9] = "@pToPlace~" + tripStart.ToPlace;
        //    array[10] = "@pToPlaceLatitude~" + tripStart.ToPlaceLatitude;
        //    array[11] = "@pToPlaceLongitude~" + tripStart.ToPlaceLongitude;
        //    array[12] = "@pTotalKm~" + tripStart.TotalKM;
        //    array[13] = "@pRemarks~" + tripStart.Remarks;
        //    array[14] = "@pCreateBy~" + tripStart.CreateBy;
        //    array[15] = "@pIsActive~1";

        //    string result = da.ExcNonQuery(ref array, true);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            tripStart.TripId = Convert.ToInt64(array[1]);
        //            tripStart.Success = true;
        //            tripStart.IsTripCompleted = false;
        //            tripStart.ReturnMessage = "Trip Started Succesfully.";
        //        }
        //        else
        //        {
        //            tripStart.IsTripCompleted = false;
        //            tripStart.Success = false;
        //            tripStart.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return tripStart;
        //}


        [HttpPost]
        [Route("api/Trip/TripEnd")]
        public TripEnd TripEndAdd([FromBody] TripEnd tripEnd)
        {
            if (tripEnd == null)
            {
                tripEnd = new TripEnd();
            }
            if (tripEnd != null && tripEnd.EndMeterReadingPhoto != null)
            {
                if (tripEnd.EndMeterReadingPhoto != "")
                {
                    if (tripEnd.EndMeterReadingPhoto.Contains("TripMeterReadingPhotoFiles"))
                    {
                        tripEnd.EndMeterReadingPhoto = tripEnd.EndMeterReadingPhoto;
                    }
                    else
                    {
                        tripEnd.EndMeterReadingPhoto = GetMeterReadingPhotoPath(tripEnd.EndMeterReadingPhoto);
                    }
                }
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(tripEnd);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/TripEnd");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                StatusCode result = bllTrip.TripEndAdd(tripEnd);
                if (result != null && result.Data != null)
                {
                    return (result.Data as TripEnd);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return tripEnd;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[13];

        //    array[0] = "spTripEnd_Add";
        //    array[1] = "@pTripId~" + tripEnd.TripId;
        //    array[2] = "@pUserId~" + tripEnd.UserId;
        //    array[3] = "@pEndTripLatitude~" + tripEnd.EndTripLatitude;
        //    array[4] = "@pEndTripLongitude~" + tripEnd.EndTripLongitude;
        //    array[5] = "@pEndMeterReading~" + tripEnd.EndMeterReading;
        //    array[6] = "@pEndMeterReadingPhoto~" + meterReadingPhotoPath;
        //    array[7] = "@pTotalTripKM~" + tripEnd.TotalTripKM;
        //    array[8] = "@pActualKm~" + tripEnd.ActualKM;
        //    array[9] = "@pRemarks~" + tripEnd.Remarks;
        //    array[10] = "@pUpdateBy~" + tripEnd.UpdateBy;
        //    array[11] = "@pIsTripCompleted~" + tripEnd.IsTripCompleted;
        //    array[12] = "@pEndTripLocation~" + tripEnd.EndTripLocation;

        //    string result = da.ExcNonQuery(ref array, false);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            tripEnd.IsTripCompleted = true;
        //            tripEnd.Success = true;
        //            tripEnd.ReturnMessage = "Data Processed Succesfully.";
        //        }
        //        else
        //        {
        //            tripEnd.IsTripCompleted = false;
        //            tripEnd.Success = false;
        //            tripEnd.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return tripEnd;
        //}

        [HttpPost]
        [Route("api/Trip/GetTripList")]
        public List<Trip> GetTripList([FromBody] GetTripList tripList)
        {
            if (tripList == null)
            {
                tripList = new GetTripList();
            }
            List<Trip> myTripList = new List<Trip>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(tripList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/GetTripList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                tripList.StartDate = tripList.StartDate.ToDateConvertYYYYMMDD();
                tripList.EndDate = tripList.EndDate.ToDateConvertYYYYMMDD();

                var result = bllTrip.GetTripList(tripList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Trip>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Trip>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[5];
        //    array[0] = "spTripMaster_ListAll";
        //    array[1] = "@pTripId~" + tripList.TripId;
        //    array[2] = "@pUserId~" + tripList.UserId;
        //    array[3] = "@pStartDate~" + tripList.StartDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    array[4] = "@pEndDate~" + tripList.EndDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Trip myTrip = new Trip();
        //                myTrip.TripId = Convert.ToInt64(dtData.Rows[i]["TripId"].ToString());
        //                myTrip.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                myTrip.VehicleTypeId = Convert.ToInt64(dtData.Rows[i]["VehicleTypeId"].ToString());
        //                myTrip.VehicleTypeName = dtData.Rows[i]["VehicleTypeName"].ToString();
        //                myTrip.UserName = dtData.Rows[i]["UserName"].ToString();
        //                myTrip.FromPlace = dtData.Rows[i]["FromPlace"].ToString();

        //                //if (dtData.Rows[i]["FromPlaceLatitude"] == null || dtData.Rows[i]["FromPlaceLatitude"].ToString() == "")
        //                //{
        //                //    myTrip.FromPlaceLatitude = 0;
        //                //}
        //                //else
        //                //{
        //                //    myTrip.FromPlaceLatitude = float.Parse(dtData.Rows[i]["FromPlaceLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);// (float)dtData.Rows[i]["FromPlaceLatitude"];
        //                //}
        //                //if (dtData.Rows[i]["FromPlaceLongitude"] == null || dtData.Rows[i]["FromPlaceLongitude"].ToString() == "")
        //                //{
        //                //    myTrip.FromPlaceLongitude = 0;
        //                //}
        //                //else
        //                //{
        //                //    myTrip.FromPlaceLongitude = float.Parse(dtData.Rows[i]["FromPlaceLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                //}

        //                myTrip.FromPlaceLatitude = float.Parse(dtData.Rows[i]["FromPlaceLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myTrip.FromPlaceLongitude = float.Parse(dtData.Rows[i]["FromPlaceLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);

        //                myTrip.StartMeterReading = Convert.ToInt64(dtData.Rows[i]["StartMeterReading"]);
        //                myTrip.StartMeterReadingPhoto = dtData.Rows[i]["StartMeterReadingPhoto"].ToString();
        //                myTrip.ToPlace = dtData.Rows[i]["ToPlace"].ToString();

        //                //if (dtData.Rows[i]["ToPlaceLatitude"] == null || dtData.Rows[i]["ToPlaceLatitude"].ToString() == "")
        //                //{
        //                //    myTrip.ToPlaceLatitude = 0;
        //                //}
        //                //else
        //                //{
        //                //    myTrip.ToPlaceLatitude = float.Parse(dtData.Rows[i]["ToPlaceLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                //}
        //                //if (dtData.Rows[i]["ToPlaceLongitude"] == null || dtData.Rows[i]["ToPlaceLongitude"].ToString() == "")
        //                //{
        //                //    myTrip.ToPlaceLongitude = 0;
        //                //}
        //                //else
        //                //{
        //                //    myTrip.ToPlaceLongitude = float.Parse(dtData.Rows[i]["ToPlaceLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                //}
        //                myTrip.ToPlaceLatitude = float.Parse(dtData.Rows[i]["ToPlaceLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myTrip.ToPlaceLongitude = float.Parse(dtData.Rows[i]["ToPlaceLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);

        //                myTrip.EndMeterReading = Convert.ToInt64(dtData.Rows[i]["EndMeterReading"].ToString() == "" ? "0" : dtData.Rows[i]["EndMeterReading"].ToString());
        //                myTrip.EndMeterReadingPhoto = dtData.Rows[i]["EndMeterReadingPhoto"].ToString();
        //                myTrip.TotalKM = float.Parse(dtData.Rows[i]["TotalKm"].ToString() == "" ? "0" : dtData.Rows[i]["TotalKm"].ToString());
        //                myTrip.TotalTripKM = float.Parse(dtData.Rows[i]["TotalTripKM"].ToString() == "" ? "0" : dtData.Rows[i]["TotalTripKM"].ToString());

        //                myTrip.ActualKM = float.Parse(dtData.Rows[i]["ActualKm"].ToString() == "" ? "0" : dtData.Rows[i]["ActualKm"].ToString());
        //                myTrip.TripStartDate = dtData.Rows[i]["TripStartDate"].ToString().ToDateYYYYMMDD();
        //                myTrip.TripStartTime = dtData.Rows[i]["TripStartTime"].ToString();
        //                myTrip.TripDate = dtData.Rows[i]["TripDate"].ToString();
        //                myTrip.TripTime = dtData.Rows[i]["TripTime"].ToString();
        //                //if (dtData.Rows[i]["IsTripCompleted"].ToString() == "")
        //                //{
        //                //    myTrip.IsTripCompleted = false;
        //                //}
        //                //else
        //                //{
        //                //    myTrip.IsTripCompleted = Convert.ToBoolean(dtData.Rows[i]["IsTripCompleted"].ToString());
        //                //}
        //                myTrip.IsTripCompleted = Convert.ToBoolean(dtData.Rows[i]["IsTripCompleted"].ToString());
        //                myTrip.CreateDateTime = dtData.Rows[i]["CreateDateTime"].ToString().ToDateYYYYMMDDHHmm();
        //                myTrip.TripCompletionDateTime = dtData.Rows[i]["TripCompletionDateTime"].ToString().ToDateYYYYMMDDHHmm();
        //                //if (dtData.Rows[i]["EndTripLatitude"] == null || dtData.Rows[i]["EndTripLatitude"].ToString() == "")
        //                //{
        //                //    myTrip.EndTripLatitude = 0;
        //                //}
        //                //else
        //                //{
        //                //    myTrip.EndTripLatitude = float.Parse(dtData.Rows[i]["EndTripLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                //}
        //                //if (dtData.Rows[i]["EndTripLongitude"] == null || dtData.Rows[i]["EndTripLongitude"].ToString() == "")
        //                //{
        //                //    myTrip.EndTripLongitude = 0;
        //                //}
        //                //else
        //                //{
        //                //    myTrip.EndTripLongitude = float.Parse(dtData.Rows[i]["EndTripLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                //}

        //                myTrip.EndTripLatitude = float.Parse(dtData.Rows[i]["EndTripLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myTrip.EndTripLongitude = float.Parse(dtData.Rows[i]["EndTripLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myTrip.EndTripLocation = dtData.Rows[i]["EndTripLocation"].ToString();
        //                myTrip.TripEndDate = dtData.Rows[i]["TripEndDate"].ToString().ToDateYYYYMMDD();
        //                myTrip.TripEndTime = dtData.Rows[i]["TripEndTime"].ToString();
        //                myTrip.TripRemarks = dtData.Rows[i]["TripRemarks"].ToString();
        //                myTrip.VisitCount = Convert.ToInt64(dtData.Rows[i]["VisitCount"].ToString());

        //                myTripList.Add(myTrip);
        //            }
        //        }

        //    }
        //    return myTripList;
        //}

        [HttpPost]
        [Route("api/Trip/GetTripAttendanceLocationList")]
        public List<TripList> GetTripAttendanceLocationList([FromBody] GetTripList tripList)
        {
            if (tripList == null)
            {
                tripList = new GetTripList();
            }
            List<TripList> myTripList = new List<TripList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(tripList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/GetTripAttendanceLocationList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                tripList.StartDate = tripList.StartDate.ToDateConvertYYYYMMDD();
                tripList.EndDate = tripList.EndDate.ToDateConvertYYYYMMDD();

                var result = bllTrip.GetTripAttendanceLocationList(tripList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<TripList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<TripList>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[5];
        //    array[0] = "spTripAttendanceLocation_ListAll";
        //    array[1] = "@pTripId~" + tripList.TripId;
        //    array[2] = "@pUserId~" + tripList.UserId;
        //    array[3] = "@pStartDate~" + tripList.StartDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    array[4] = "@pEndDate~" + tripList.EndDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                TripList myTrip = new TripList();
        //                myTrip.AttendanceId = dtData.Rows[i]["AttendanceId"].ToString();
        //                if (dtData.Rows[i]["TripDate"] == null || dtData.Rows[i]["TripDate"].ToString() == "")
        //                {
        //                    myTrip.TripDate = "";
        //                }
        //                else
        //                {
        //                    myTrip.TripDate = dtData.Rows[i]["TripDate"].ToString();
        //                }
        //                myTrip.TotalTrips = dtData.Rows[i]["TotalTrips"].ToString();
        //                myTrip.MapKm = float.Parse(dtData.Rows[i]["MapKm"].ToString());
        //                myTrip.ActualKm = float.Parse(dtData.Rows[i]["ActualKm"].ToString());
        //                myTrip.TotalTripKM = float.Parse(dtData.Rows[i]["TotalTripKM"].ToString());
        //                myTrip.AttendanceStatus = dtData.Rows[i]["AttendanceStatus"].ToString();


        //                myTripList.Add(myTrip);
        //            }
        //        }
        //    }
        //    return myTripList;
        //}

        [HttpPost]
        [Route("api/Trip/GetTripListByAttendanceId")]
        public List<Trip> GetTripListByAttendanceId([FromBody] TripListByAttendanceId tripList)
        {
            if (tripList == null)
            {
                tripList = new TripListByAttendanceId();
            }
            List<Trip> myTripList = new List<Trip>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(tripList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/GetTripListByAttendanceId");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                var result = bllTrip.GetTripListByAttendanceId(tripList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Trip>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Trip>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[2];
        //    array[0] = "spTripMaster_GetByAttendanceId";
        //    array[1] = "@pAttendanceId~" + tripList.AttendanceId;

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Trip myTrip = new Trip();
        //                myTrip.TripId = Convert.ToInt64(dtData.Rows[i]["TripId"].ToString());
        //                myTrip.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                myTrip.VehicleTypeId = Convert.ToInt64(dtData.Rows[i]["VehicleTypeId"].ToString());
        //                myTrip.VehicleTypeName = dtData.Rows[i]["VehicleTypeName"].ToString();
        //                myTrip.UserName = dtData.Rows[i]["UserName"].ToString();
        //                myTrip.FromPlace = dtData.Rows[i]["FromPlace"].ToString();
        //                myTrip.FromPlaceLatitude = float.Parse(dtData.Rows[i]["FromPlaceLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);// (float)dtData.Rows[i]["FromPlaceLatitude"];
        //                myTrip.FromPlaceLongitude = float.Parse(dtData.Rows[i]["FromPlaceLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myTrip.StartMeterReading = Convert.ToInt64(dtData.Rows[i]["StartMeterReading"]);
        //                myTrip.StartMeterReadingPhoto = dtData.Rows[i]["StartMeterReadingPhoto"].ToString();
        //                myTrip.ToPlace = dtData.Rows[i]["ToPlace"].ToString();
        //                myTrip.ToPlaceLatitude = float.Parse(dtData.Rows[i]["ToPlaceLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myTrip.ToPlaceLongitude = float.Parse(dtData.Rows[i]["ToPlaceLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                myTrip.EndTripLocation = dtData.Rows[i]["EndTripLocation"].ToString();
        //                myTrip.EndMeterReading = Convert.ToInt64(dtData.Rows[i]["EndMeterReading"].ToString() == "" ? "0" : dtData.Rows[i]["EndMeterReading"].ToString());
        //                myTrip.EndMeterReadingPhoto = dtData.Rows[i]["EndMeterReadingPhoto"].ToString();
        //                myTrip.TotalKM = float.Parse(dtData.Rows[i]["TotalKm"].ToString() == "" ? "0" : dtData.Rows[i]["TotalKm"].ToString());
        //                myTrip.TotalTripKM = float.Parse(dtData.Rows[i]["TotalTripKM"].ToString() == "" ? "0" : dtData.Rows[i]["TotalTripKM"].ToString());
        //                myTrip.ActualKM = float.Parse(dtData.Rows[i]["ActualKm"].ToString() == "" ? "0" : dtData.Rows[i]["ActualKm"].ToString());
        //                myTrip.TripDate = dtData.Rows[i]["TripDate"].ToString();
        //                myTrip.TripTime = dtData.Rows[i]["TripTime"].ToString();
        //                if (dtData.Rows[i]["IsTripCompleted"].ToString() == "")
        //                {
        //                    myTrip.IsTripCompleted = false;
        //                }
        //                else
        //                {
        //                    myTrip.IsTripCompleted = Convert.ToBoolean(dtData.Rows[i]["IsTripCompleted"].ToString());
        //                }
        //                myTrip.TripCompletionDateTime = dtData.Rows[i]["TripCompletionDateTime"].ToString().ToDateYYYYMMDDHHmm();
        //                if (dtData.Rows[i]["EndTripLatitude"] == null || dtData.Rows[i]["EndTripLatitude"].ToString() == "")
        //                {
        //                    myTrip.EndTripLatitude = 0;
        //                }
        //                else
        //                {
        //                    myTrip.EndTripLatitude = float.Parse(dtData.Rows[i]["EndTripLatitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                }
        //                if (dtData.Rows[i]["EndTripLongitude"] == null || dtData.Rows[i]["EndTripLongitude"].ToString() == "")
        //                {
        //                    myTrip.EndTripLongitude = 0;
        //                }
        //                else
        //                {
        //                    myTrip.EndTripLongitude = float.Parse(dtData.Rows[i]["EndTripLongitude"].ToString(), CultureInfo.InvariantCulture.NumberFormat);
        //                }
        //                myTrip.EndTripLocation = dtData.Rows[i]["EndTripLocation"].ToString();
        //                myTripList.Add(myTrip);
        //            }
        //        }

        //    }
        //    return myTripList;
        //}

        [HttpPost]
        [Route("api/Trip/GetVehicleTypeList")]
        public List<VehicleType> GetVehicleTypeList([FromBody] GetVehicleTypeList tripList)
        {
            if (tripList == null)
            {
                tripList = new GetVehicleTypeList();
            }            
            List<VehicleType> myVehicleTypeList = new List<VehicleType>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(tripList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/GetVehicleTypeList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                var result = bllTrip.GetVehicleTypeList(tripList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<VehicleType>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<VehicleType>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[2];
        //    array[0] = "spVehicleTypeMaster_ListAll";
        //    array[1] = "@pVehicleTypeId~0";

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                VehicleType vType = new VehicleType();
        //                vType.VehicleTypeId = Convert.ToInt64(dtData.Rows[i]["VehicleTypeId"].ToString());
        //                vType.VehicleTypeName = dtData.Rows[i]["VehicleTypeName"].ToString();
        //                myVehicleTypeList.Add(vType);
        //            }
        //        }

        //    }
        //    return myVehicleTypeList;
        //}

        #region "User Trip Location"
        [HttpPost]
        [Route("api/Trip/SendUserTripLocation")]
        public TripLocation SendUserTripLocation([FromBody] TripLocation userLocation)
        {
            if (userLocation == null)
            {
                userLocation = new TripLocation();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(userLocation);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/SendUserTripLocation");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                StatusCode result = bllTrip.SendUserTripLocation(userLocation);
                if (result != null && result.Data != null)
                {
                    return (result.Data as TripLocation);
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

        //    array[0] = "spUserTripLocation_Add";
        //    array[1] = "@pTripLocationId~0";
        //    array[2] = "@pUserId~" + userLocation.UserId;
        //    array[3] = "@pTripId~" + userLocation.TripId;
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
        [Route("api/Trip/GetUserTripLocationList")]
        public List<TripLocation> GetUserTripLocationList([FromBody] GetUserTripLocationList userLocation)
        {
            if (userLocation == null)
            {
                userLocation = new GetUserTripLocationList();
            }
            List<TripLocation> myUserLocationList = new List<TripLocation>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(userLocation);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/GetUserTripLocationList");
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

                var result = bllTrip.GetUserTripLocationList(userLocation);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<TripLocation>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<TripLocation>());

        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[6];

        //    array[0] = "spUserTripLocation_ListAll";
        //    array[1] = "@pTripLocationId~" + userLocation.TripLocationId;
        //    array[2] = "@pUserId~" + userLocation.UserId;
        //    array[3] = "@pTripId~" + userLocation.TripId;
        //    array[4] = "@pStartDate~" + userLocation.FromDate.ToDateYYYYMMDD();//.ToShortDateString();
        //    array[5] = "@pEndDate~" + userLocation.ToDate.ToDateYYYYMMDD();//.ToShortDateString();
        //    DataTable dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                TripLocation myUserLocation = new TripLocation();
        //                myUserLocation.TripLocationId = Convert.ToInt64(dtData.Rows[i]["TripLocationId"].ToString());
        //                myUserLocation.TripId = Convert.ToInt64(dtData.Rows[i]["TripId"].ToString());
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
        [Route("api/Trip/TourPlanGet")]
        public List<TourPlan> GetTourPlan([FromBody] TourPlanGet tourPlan)
        {
            if (tourPlan == null)
            {
                tourPlan = new TourPlanGet();
            }
            List<TourPlan> myTourPlanList = new List<TourPlan>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(tourPlan);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/TourPlanGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                tourPlan.FromDate = tourPlan.FromDate.ToDateConvertYYYYMMDD();
                tourPlan.ToDate = tourPlan.ToDate.ToDateConvertYYYYMMDD();

                var result = bllTrip.GetTourPlan(tourPlan);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<TourPlan>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<TourPlan>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();
        //    string[] array = new string[5];

        //    array[0] = "spTourPlan_ListAll";
        //    array[1] = "@pTourPlanId~";
        //    array[2] = "@pUserId~" + tourPlan.UserId;
        //    array[3] = "@pStartDate~" + tourPlan.FromDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    array[4] = "@pEndDate~" + tourPlan.ToDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                TourPlan oTourPlan = new TourPlan();
        //                oTourPlan.TourPlanId = Convert.ToInt64(dtData.Rows[i]["TourPlanId"].ToString());
        //                oTourPlan.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
        //                oTourPlan.PlanDate = dtData.Rows[i]["PlanDate"].ToString();
        //                oTourPlan.DayName = dtData.Rows[i]["DayName"].ToString();
        //                oTourPlan.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
        //                oTourPlan.CityStateCountry = dtData.Rows[i]["CityStateCountry"].ToString();
        //                oTourPlan.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
        //                oTourPlan.AccountName = dtData.Rows[i]["AccountName"].ToString();
        //                oTourPlan.Purpose = dtData.Rows[i]["Purpose"].ToString();
        //                oTourPlan.Remarks = dtData.Rows[i]["Remarks"].ToString();
        //                myTourPlanList.Add(oTourPlan);
        //            }
        //        }

        //    }
        //    return myTourPlanList;
        //}

        [HttpPost]
        [Route("api/Trip/TourPlanInsertUpdate")]
        public TourPlan TourPlanAdd([FromBody] TourPlan tourPlan)
        {
            if (tourPlan == null)
            {
                tourPlan = new TourPlan();
                tourPlan.ReturnMessage = "Internal Error - Mismatched Payload type";
                tourPlan.Success = false;
                return tourPlan;
            }
            #region Api Login Details Add    
            try
            {
                             
                string json = JsonConvert.SerializeObject(tourPlan);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/TripEnd");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                tourPlan.PlanDate = tourPlan.PlanDate.ToDateConvertYYYYMMDD();
                StatusCode result = bllTrip.TourPlanAdd(tourPlan);
                if (result != null && result.Data != null)
                {
                    return (result.Data as TourPlan);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return tourPlan;
        }
        //    DataAccess da = new DataAccess();
        //    string[] array = new string[8];
        //    array[0] = "spTourPlan_InsertUpdate";
        //    array[1] = "@pTourPlanId~" + tourPlan.TourPlanId;
        //    array[2] = "@pUserId~" + tourPlan.UserId;
        //    array[3] = "@pPlanDate~" + tourPlan.PlanDate;
        //    array[4] = "@pCityId~" + tourPlan.CityId;
        //    array[5] = "@pAccountMasterId~" + tourPlan.AccountMasterId;
        //    array[6] = "@pPurpose~" + tourPlan.Purpose;
        //    array[7] = "@pRemarks~" + tourPlan.Remarks;


        //    string result = da.ExcNonQuery(ref array, false);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            tourPlan.Success = true;
        //            tourPlan.ReturnMessage = "Tour Plan add or update successfully!";

        //        }
        //        else
        //        {
        //            tourPlan.Success = false;
        //            tourPlan.ReturnMessage = result;

        //        }
        //    }
        //    return tourPlan;
        //}

        [HttpPost]
        [Route("api/Trip/TourPlanDelete")]
        public TourPlan TourPlanDelete([FromBody] TourPlan tourPlan)
        {
            if (tourPlan == null)
            {
                tourPlan = new TourPlan();
            }
            Trip myTripList = new Trip();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(tourPlan);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Trip/TourPlanDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllTrip.TourPlanDelete(tourPlan);
                if (result != null && result.Data != null)
                {
                    return (result.Data as TourPlan);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return tourPlan;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[3];
        //    array[0] = "spTourPlan_Delete";
        //    array[1] = "@pTourPlanId~" + tourPlan.TourPlanId;
        //    array[2] = "@pUserId~" + tourPlan.UserId;


        //    string result = da.ExcNonQuery(ref array, false);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            tourPlan.Success = true;
        //            tourPlan.ReturnMessage = "Tour Plan deleted successfully!";

        //        }
        //        else
        //        {
        //            tourPlan.Success = false;
        //            tourPlan.ReturnMessage = result;

        //        }
        //    }
        //    return tourPlan;
        //}

        #region "Public/Private Functions"
        private string GetMeterReadingPhotoPath(string meterReadingPhotoBaseString)
        {
            //var myfilename = string.Format(@"{0}", Guid.NewGuid());
            //string meterReadingPhotoPath = WebConfigurationManager.AppSettings["TripMeterReadingPhotoPath"] + myfilename + ".jpeg";
            //string filepath = HttpContext.Current.Server.MapPath("~/TripMeterReadingPhotoFiles/" + myfilename + ".jpeg");
            //var bytess = Convert.FromBase64String(tripStart.StartMeterReadingPhoto);
            //using (var imageFile = new FileStream(filepath, FileMode.Create))
            //{
            //    imageFile.Write(bytess, 0, bytess.Length);
            //    imageFile.Flush();
            //}
            string meterReadingPhotoPath = "";

            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            meterReadingPhotoPath = Helpers.TripMeterReadingPhotoPath + myfilename + ".jpeg";            
            //Helpers.TripMeterReadingPhotoPath + myfilename + ".jpeg"; // WebConfigurationManager.AppSettings["TripMeterReadingPhotoPath"] + myfilename + ".jpeg";
            string filepath = Helpers.TripMeterReadingPhotoPath + myfilename + ".jpeg";
            //Helpers.TripMeterReadingPhotoFiles + myfilename + ".jpeg";//HttpContext.Current.Server.MapPath("~/TripMeterReadingPhotoFiles/" + myfilename + ".jpeg");
            meterReadingPhotoPath = meterReadingPhotoPath.Replace(@"wwwroot/", "");
            if (meterReadingPhotoBaseString == "" || meterReadingPhotoBaseString.ToLower() == "string")
            {
                meterReadingPhotoPath = "";
            }
            else
            {
                var bytess = Convert.FromBase64String(meterReadingPhotoBaseString);
                using (var imageFile = new FileStream(filepath, FileMode.Create))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            return meterReadingPhotoPath;

        }
        #endregion
    }
}
