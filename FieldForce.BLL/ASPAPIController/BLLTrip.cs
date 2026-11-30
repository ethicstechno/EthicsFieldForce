using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository.Services.Dropdown;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using System.Data;
using FieldForceWeb.Repository.ServiceContracts.Dropdown;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLTrip
    {
        #region Private Variable

        IRP_Trip rp_Trip;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLTrip()
        {
            rp_Trip = new RP_Trip();
        }
        public BLLTrip(SqlDbConnection context)
        {
            rp_Trip = new RP_Trip(context);
        }

        #endregion

        #region Public Method

        public StatusCode TripStartAdd(TripStart tripstart)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (tripstart.TripId > 0)
                {
                    msgg = "Updated";
                }
                rp_Trip = new RP_Trip(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                tripstart.TripId = rp_Trip.TripStartAdd(tripstart, connectionString);
                if (tripstart.TripId == 0)
                {
                    context.RollbackTransaction();
                    tripstart.Success = false;
                    tripstart.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = tripstart;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "TRIP406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                tripstart.Success = true;
                tripstart.ReturnMessage = "TripStartAdd " + msgg + " Succesfully.";
                statusCode.Data = tripstart;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "TripStartAdd " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    tripstart.TripId = Convert.ToInt64(0);
                    tripstart.Success = true;
                    tripstart.ReturnMessage = "TripStartAdd " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = tripstart;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "TripStartAdd " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    tripstart.Success = false;
                    tripstart.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = tripstart;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode TripEndAdd(TripEnd tripEnd)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (tripEnd.TripId > 0)
                {
                    msgg = "Updated";
                }
                rp_Trip = new RP_Trip(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                tripEnd.TripId = rp_Trip.TripEndAdd(tripEnd, connectionString);
                if (tripEnd.TripId == 0)
                {
                    context.RollbackTransaction();
                    tripEnd.Success = false;
                    tripEnd.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = tripEnd;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "TRIP406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                tripEnd.Success = true;
                tripEnd.ReturnMessage = "TripEndAdd " + msgg + " Succesfully.";
                statusCode.Data = tripEnd;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "TripEndAdd " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    tripEnd.TripId = Convert.ToInt64(0);
                    tripEnd.Success = true;
                    tripEnd.ReturnMessage = "TripEndAdd " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = tripEnd;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "TripEndAdd " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    tripEnd.Success = false;
                    tripEnd.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = tripEnd;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode GetTripList(GetTripList tripList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Trip.GetTripList(tripList, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetTripAttendanceLocationList(GetTripList tripList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Trip.GetTripAttendanceLocationList(tripList, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetTripListByAttendanceId(TripListByAttendanceId tripList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Trip.GetTripListByAttendanceId(tripList, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetVehicleTypeList(GetVehicleTypeList tripList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Trip.GetVehicleTypeList(tripList, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode SendUserTripLocation(TripLocation userLocation)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (userLocation.TripLocationId > 0)
                {
                    msgg = "Updated";
                }
                rp_Trip = new RP_Trip(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                userLocation.TripLocationId = rp_Trip.SendUserTripLocation(userLocation, connectionString);
                if (userLocation.TripLocationId == 0)
                {
                    context.RollbackTransaction();
                    userLocation.Success = false;
                    userLocation.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = userLocation;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "TRIP406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                userLocation.Success = true;
                userLocation.ReturnMessage = "TripLocation " + msgg + " Succesfully.";
                statusCode.Data = userLocation;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "TripLocation " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    userLocation.TripLocationId = Convert.ToInt64(0);
                    userLocation.Success = true;
                    userLocation.ReturnMessage = "TripLocation " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = userLocation;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "TripLocation " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    userLocation.Success = false;
                    userLocation.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = userLocation;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode GetUserTripLocationList(GetUserTripLocationList userLocation)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Trip.GetUserTripLocationList(userLocation, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetTourPlan(TourPlanGet tourPlan)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Trip.GetTourPlan(tourPlan, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode TourPlanAdd(TourPlan tourPlan)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (tourPlan.TourPlanId > 0)
                {
                    msgg = "Updated";
                }
                rp_Trip = new RP_Trip(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                tourPlan.TourPlanId = rp_Trip.TourPlanAdd(tourPlan, connectionString);
                if (tourPlan.TourPlanId == 0)
                {
                    context.RollbackTransaction();
                    tourPlan.Success = false;
                    tourPlan.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = tourPlan;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "TRIP406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                tourPlan.Success = true;
                tourPlan.ReturnMessage = "TourPlan " + msgg + " Succesfully.";
                statusCode.Data = tourPlan;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "TourPlan " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    tourPlan.TourPlanId = Convert.ToInt64(0);
                    tourPlan.Success = true;
                    tourPlan.ReturnMessage = "TourPlan " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = tourPlan;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "TourPlan " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    tourPlan.Success = false;
                    tourPlan.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = tourPlan;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode TourPlanDelete(TourPlan tourPlan)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Trip = new RP_Trip(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                tourPlan.TourPlanId = rp_Trip.TourPlanDelete(tourPlan, connectionString);
                if (tourPlan.TourPlanId == 0)
                {
                    tourPlan.Success = false;
                    tourPlan.ReturnMessage = "Something went wrong. Please contact the administration.";
                    tourPlan.TourPlanId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "Trip406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                tourPlan.Success = true;
                tourPlan.ReturnMessage = "Trip Deleted Succesfully.";
                statusCode.Data = tourPlan;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Trip Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    tourPlan.Success = true;
                    tourPlan.ReturnMessage = "Trip Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = tourPlan;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Trip Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    tourPlan.Success = false;
                    tourPlan.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = tourPlan;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }

        #endregion
    }
}
