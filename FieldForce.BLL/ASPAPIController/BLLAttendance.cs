using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.Services.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using System.Data;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLAttendance
    {
        #region Private Variable

        IRP_Attendance rp_Attendance;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLAttendance()
        {
            rp_Attendance = new RP_Attendance();
        }
        public BLLAttendance(SqlDbConnection context)
        {
            rp_Attendance = new RP_Attendance(context);
        }

        #endregion

        #region Public Method
        public StatusCode GetTodayAttendance(GetTodayAttendance clockIn)
        {
            StatusCode statusCode = new StatusCode();
            try
            {                
                var result = rp_Attendance.GetTodayAttendance(clockIn, connectionString);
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
        public StatusCode GetCurrentMonthAttendance(GetCurrentMonthAttendance clockIn)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetCurrentMonthAttendance(clockIn, connectionString);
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
        public StatusCode GetDatewiseAttendance(GetDatewiseAttendance clockIn)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetDatewiseAttendance(clockIn, connectionString);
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
        public StatusCode ClockIn(ClockInUpdate clockIn)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (clockIn.AttendanceId > 0)
                {
                    msgg = "Updated";
                }
                rp_Attendance = new RP_Attendance(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                clockIn.AttendanceId = rp_Attendance.ClockIn(clockIn, connectionString);
                if (clockIn.AttendanceId == 0)
                {
                    context.RollbackTransaction();
                    clockIn.Success = false;
                    clockIn.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = clockIn;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ATTENDANCE06";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                clockIn.Success = true;
                clockIn.ReturnMessage = "Attendance " + msgg + " Succesfully.";
                statusCode.Data = clockIn;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Attendance " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    clockIn.AttendanceId = Convert.ToInt64(0);
                    clockIn.Success = true;
                    clockIn.ReturnMessage = "Attendance " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = clockIn;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Attendance " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    clockIn.Success = false;
                    clockIn.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = clockIn;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode ClockOut(ClockOutPayLoad clockout)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (clockout.AttendanceId > 0)
                {
                    msgg = "Updated";
                }
                rp_Attendance = new RP_Attendance(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                clockout.AttendanceId = rp_Attendance.ClockOut(clockout, connectionString);
                if (clockout.AttendanceId == 0)
                {
                    context.RollbackTransaction();
                    clockout.Success = false;
                    clockout.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = clockout;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ATTENDANCE06";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                clockout.Success = true;
                clockout.ReturnMessage = "Attendance " + msgg + " Succesfully.";
                statusCode.Data = clockout;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Attendance " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    clockout.AttendanceId = Convert.ToInt64(0);
                    clockout.Success = true;
                    clockout.ReturnMessage = "Attendance " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = clockout;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Attendance " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    clockout.Success = false;
                    clockout.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = clockout;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode SendUserLocation(UserLocationSet userLocation)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (userLocation.AttendanceLocationId > 0)
                {
                    msgg = "Updated";
                }
                rp_Attendance = new RP_Attendance(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                userLocation.AttendanceLocationId = rp_Attendance.SendUserLocation(userLocation, connectionString);
                if (userLocation.AttendanceLocationId == 0)
                {
                    context.RollbackTransaction();
                    userLocation.Success = false;
                    userLocation.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = userLocation;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ATTENDANCE06";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                userLocation.Success = true;
                userLocation.ReturnMessage = "Attendance " + msgg + " Succesfully.";
                statusCode.Data = userLocation;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Attendance " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    userLocation.AttendanceLocationId = Convert.ToInt64(0);
                    userLocation.Success = true;
                    userLocation.ReturnMessage = "Attendance " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = userLocation;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Attendance " + msgg + " Succesfully.";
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
        public StatusCode GetUserLocationList(UserLocationGet userLocation)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetUserLocationList(userLocation, connectionString);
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
        public StatusCode GetUserLocationListById(UserLocationUserWiseGet userLocation)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetUserLocationListById(userLocation, connectionString);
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
        public StatusCode GetLeaveApplication(LeaveApplicationListAll leaveApplication)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetLeaveApplication(leaveApplication, connectionString);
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
        public StatusCode LeaveApplicationAdd(LeaveApplicationAddUpdate leaveApplication)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (leaveApplication.LeaveApplicationId > 0)
                {
                    msgg = "Updated";
                }
                rp_Attendance = new RP_Attendance(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                leaveApplication.LeaveApplicationId = rp_Attendance.LeaveApplicationAdd(leaveApplication, connectionString);
                if (leaveApplication.LeaveApplicationId == 0)
                {
                    context.RollbackTransaction();
                    leaveApplication.Success = false;
                    leaveApplication.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = leaveApplication;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ATTENDANCE06";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                leaveApplication.Success = true;
                leaveApplication.ReturnMessage = "Attendance " + msgg + " Succesfully.";
                statusCode.Data = leaveApplication;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Attendance " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    leaveApplication.LeaveApplicationId = Convert.ToInt64(0);
                    leaveApplication.Success = true;
                    leaveApplication.ReturnMessage = "Attendance " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = leaveApplication;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Attendance " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    leaveApplication.Success = false;
                    leaveApplication.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = leaveApplication;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode LeaveApplicationDelete(LeaveApplicationDelete leaveApplication)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Attendance = new RP_Attendance(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                leaveApplication.LeaveApplicationId = rp_Attendance.LeaveApplicationDelete(leaveApplication, connectionString);
                if (leaveApplication.LeaveApplicationId == 0)
                {
                    leaveApplication.Success = false;
                    leaveApplication.ReturnMessage = "Something went wrong. Please contact the administration.";
                    leaveApplication.LeaveApplicationId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ATTENDANCE406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                leaveApplication.Success = true;
                leaveApplication.ReturnMessage = "Attendance Deleted Succesfully.";
                statusCode.Data = leaveApplication;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Attendance Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    leaveApplication.Success = true;
                    leaveApplication.ReturnMessage = "Attendance Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = leaveApplication;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Attendance Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    leaveApplication.Success = false;
                    leaveApplication.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = leaveApplication;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode GetLeaveTypeList(FixedPayloadUserId leaveType)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetLeaveTypeList(leaveType, connectionString);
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
        public StatusCode LeaveApprovalPendingGet(FixedPayloadUserId leaveApplication)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.LeaveApprovalPendingGet(leaveApplication, connectionString);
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
        public StatusCode LeaveApplicationApproval(LeaveApplicationApproval leaveApplication)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                if (leaveApplication.LeaveApplicationId > 0)
                {
                    msgg = "Updated";
                }
                rp_Attendance = new RP_Attendance(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                leaveApplication.LeaveApplicationId = rp_Attendance.LeaveApplicationApproval(leaveApplication, connectionString);
                if (leaveApplication.LeaveApplicationId == 0)
                {
                    context.RollbackTransaction();
                    leaveApplication.Success = false;
                    leaveApplication.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = leaveApplication;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "LEAVEAPPLICATION06";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                leaveApplication.Success = true;
                leaveApplication.ReturnMessage = "leaveApplication " + msgg + " Succesfully.";
                statusCode.Data = leaveApplication;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "leaveApplication " + msgg + " Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    leaveApplication.LeaveApplicationId = Convert.ToInt64(0);
                    leaveApplication.Success = true;
                    leaveApplication.ReturnMessage = "leaveApplication " + msgg + " Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = leaveApplication;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "leaveApplication " + msgg + " Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    leaveApplication.Success = false;
                    leaveApplication.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = leaveApplication;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode GetUsersLastSyncLocation(FixedPayloadUserId usersLastSyncLocation)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetUsersLastSyncLocation(usersLastSyncLocation, connectionString);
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
        public StatusCode GetLeaveApplicationEntryList(LeaveApplicationEntryGets leaveApplication)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetLeaveApplicationEntryList(leaveApplication, connectionString);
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
        public StatusCode GetLeaveApplicationEntryDetails(LeaveApplicationEntryDetailsGets leaveApplication)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Attendance.GetLeaveApplicationEntryDetails(leaveApplication, connectionString);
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

        #endregion
    }
}
