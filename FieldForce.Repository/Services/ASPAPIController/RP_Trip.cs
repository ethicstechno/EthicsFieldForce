using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ASPAPIController
{
    public class RP_Trip : IRP_Trip
    {

        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Trip()
        {
            context = new SqlDbConnection();
        }

        public RP_Trip(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method

        public long TripStartAdd(TripStart tripstart, string connectionString)
        {
            try
            { 
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTripStart_Add";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTripId", tripstart.TripId);
                parameter.AddParam("@pUserId", tripstart.UserId, DbType.Int64);
                parameter.AddParam("@pVehicleTypeID", tripstart.VehicleTypeId, DbType.Int64);
                parameter.AddParam("@pFromPlace", tripstart.FromPlace);
                parameter.AddParam("@pFromPlaceLatitude", tripstart.FromPlaceLatitude);
                parameter.AddParam("@pFromPlaceLongitude", tripstart.FromPlaceLongitude);
                parameter.AddParam("@pStartMeterReading", tripstart.StartMeterReading);
                parameter.AddParam("@pStartMeterReadingPhoto", tripstart.StartMeterReadingPhoto);
                parameter.AddParam("@pToPlace", tripstart.ToPlace);
                parameter.AddParam("@pToPlaceLatitude", tripstart.ToPlaceLatitude);
                parameter.AddParam("@pToPlaceLongitude", tripstart.ToPlaceLongitude);
                parameter.AddParam("@pTotalKm", tripstart.TotalKM, DbType.Int64);
                parameter.AddParam("@pRemarks", tripstart.Remarks);
                parameter.AddParam("@pCreateBy", tripstart.CreateBy);          
                parameter.AddParam("@pIsActive", tripstart.IsActive, DbType.Byte);
                parameter.AddParam("@pParameterString", tripstart.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    tripstart.TripId = Convert.ToInt64(arrayList[0]);
                }
                return tripstart.TripId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long TripEndAdd(TripEnd tripEnd, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTripEnd_Add";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTripId", tripEnd.TripId);
                parameter.AddParam("@pUserId", tripEnd.UserId, DbType.Int64);
                parameter.AddParam("@pEndTripLatitude", tripEnd.EndTripLatitude);
                parameter.AddParam("@pEndTripLongitude", tripEnd.EndTripLongitude);
                parameter.AddParam("@pEndMeterReading", tripEnd.EndMeterReading);
                parameter.AddParam("@pEndMeterReadingPhoto", tripEnd.EndMeterReadingPhoto);
                parameter.AddParam("@pTotalTripKM", tripEnd.TotalTripKM);
                parameter.AddParam("@pActualKm", tripEnd.ActualKM, DbType.Int64);
                parameter.AddParam("@pRemarks", tripEnd.Remarks);
                parameter.AddParam("@pUpdateBy", tripEnd.UpdateBy);
                parameter.AddParam("@pIsTripCompleted", tripEnd.IsTripCompleted);
                parameter.AddParam("@pEndTripLocation", tripEnd.EndTripLocation);
                parameter.AddParam("@pParameterString", tripEnd.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    tripEnd.TripId = Convert.ToInt64(arrayList[0]);
                }
                return tripEnd.TripId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<Trip> GetTripList(GetTripList tripList, string connectionString)
        {
            DataTable dtTripDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTripMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTripId", tripList.TripId);
                parameter.AddParam("@pUserId", tripList.UserId, DbType.Int64);
               // parameter.AddParam("@pParameterString", tripList.ParameterString);
                parameter.AddParam("@pStartDate", tripList.StartDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", tripList.EndDate.ToDateYYYYMMDD());
                context.FillDataTable(connectionString, dtTripDetails, parameter);
                return dtTripDetails.ConvertToList<Trip>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Trip>();
        }
        public List<TripList> GetTripAttendanceLocationList(GetTripList tripList, string connectionString)
        {
            DataTable dtTripDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTripAttendanceLocation_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTripId", tripList.TripId);
                parameter.AddParam("@pUserId", tripList.UserId, DbType.Int64);
               // parameter.AddParam("@pParameterString", tripList.ParameterString);
                parameter.AddParam("@pStartDate", tripList.StartDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", tripList.EndDate.ToDateYYYYMMDD());
                context.FillDataTable(connectionString, dtTripDetails, parameter);
                return dtTripDetails.ConvertToList<TripList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<TripList>();
        }
        public List<Trip> GetTripListByAttendanceId(TripListByAttendanceId tripList, string connectionString)
        {
            DataTable dtTripDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTripMaster_GetByAttendanceId";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAttendanceId", tripList.AttendanceId);
                //parameter.AddParam("@pUserId", tripList.UserId, DbType.Int64);
                //parameter.AddParam("@pParameterString", tripList.ParameterString);
                context.FillDataTable(connectionString, dtTripDetails, parameter);
                return dtTripDetails.ConvertToList<Trip>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Trip>();
        }
        public List<VehicleType> GetVehicleTypeList(GetVehicleTypeList tripList, string connectionString)
        {
            DataTable dtTripDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVehicleTypeMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVehicleTypeId", tripList.VehicleTypeId);
                //parameter.AddParam("@pUserId", tripList.UserId, DbType.Int64);
                //parameter.AddParam("@pParameterString", tripList.ParameterString);
                context.FillDataTable(connectionString, dtTripDetails, parameter);
                return dtTripDetails.ConvertToList<VehicleType>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<VehicleType>();
        }
        public long SendUserTripLocation(TripLocation userLocation, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserTripLocation_Add";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTripLocationId", userLocation.TripLocationId, DbType.Int64);
                parameter.AddParam("@pUserId", userLocation.UserId, DbType.Int64);
                parameter.AddParam("@pTripId", userLocation.TripId);        
                parameter.AddParam("@pLatitude", userLocation.Latitude);
                parameter.AddParam("@pLongitude", userLocation.Longitude);
                parameter.AddParam("@pLocation", userLocation.Location);
                parameter.AddParam("@pParameterString", userLocation.ParameterString);
                parameter.AddParam("@pReferenceTableName", userLocation.ReferenceTableName);
                parameter.AddParam("@pReferenceId", userLocation.ReferenceId);
                parameter.AddParam("@pMapKM", userLocation.MapKM);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    userLocation.TripId = Convert.ToInt64(arrayList[0]);
                }
                return userLocation.TripId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<TripLocation> GetUserTripLocationList(GetUserTripLocationList userLocation, string connectionString)
        {
            DataTable dtTripDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserTripLocation_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTripLocationId", userLocation.TripLocationId);
                parameter.AddParam("@pUserId", userLocation.UserId);
                parameter.AddParam("@pTripId", userLocation.TripId);
                parameter.AddParam("@pStartDate", userLocation.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", userLocation.ToDate.ToDateYYYYMMDD());
                //parameter.AddParam("@pParameterString", userLocation.ParameterString);
                context.FillDataTable(connectionString, dtTripDetails, parameter);
                return dtTripDetails.ConvertToList<TripLocation>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<TripLocation>();
        }
        public List<TourPlan> GetTourPlan(TourPlanGet tourPlan, string connectionString)
        {
            DataTable dtTripDetails = new DataTable();
            try
            { 

                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTourPlan_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTourPlanId", tourPlan.TourPlanId, DbType.Int64);
                parameter.AddParam("@pUserId", tourPlan.UserId, DbType.Int64);
                parameter.AddParam("@pStartDate", tourPlan.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", tourPlan.ToDate.ToDateYYYYMMDD());
                context.FillDataTable(connectionString, dtTripDetails, parameter);
                return dtTripDetails.ConvertToList<TourPlan>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<TourPlan>();
        }
        public long TourPlanAdd(TourPlan tourPlan, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTourPlan_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTourPlanId", tourPlan.TourPlanId);
                parameter.AddParam("@pUserId", tourPlan.UserId, DbType.Int64);
                parameter.AddParam("@pPlanDate", tourPlan.PlanDate.ToDateYYYYMMDD());
                parameter.AddParam("@pCityId", tourPlan.CityId, DbType.Int64);
                parameter.AddParam("@pAccountMasterId", tourPlan.AccountMasterId, DbType.Int64);
                parameter.AddParam("@pPurpose", tourPlan.Purpose);
                parameter.AddParam("@pRemarks", tourPlan.Remarks);           
                parameter.AddParam("@pParameterString", tourPlan.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    tourPlan.TourPlanId = Convert.ToInt64(arrayList[0]);
                }
                return tourPlan.TourPlanId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long TourPlanDelete(TourPlan tourPlan, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTourPlan_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTourPlanId", tourPlan.TourPlanId);
                parameter.AddParam("@pUserId", tourPlan.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", tourPlan.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    tourPlan.TourPlanId = Convert.ToInt64(arrayList[0]);
                }
                return tourPlan.TourPlanId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        #endregion
    }
}
