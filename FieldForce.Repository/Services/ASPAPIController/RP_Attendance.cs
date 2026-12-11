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
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace FieldForceWeb.Repository.Services.ASPAPIController
{
    public class RP_Attendance : IRP_Attendance
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Attendance()
        {
            context = new SqlDbConnection();
        }

        public RP_Attendance(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method
        public List<Attendence> GetTodayAttendance(GetTodayAttendance clockIn, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserAttendance_GetByUserId";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", clockIn.UserId,DbType.Int64);
                //parameter.AddParam("@pParameterString", clockIn.ParameterString);
                if (clockIn.CreateDateTime.ToString() == "1/1/0001 12:00:00 AM")
                {
                    parameter.AddParam("@pCreateDate", DBNull.Value);
                }
                else
                {
                    parameter.AddParam("@pCreateDate", clockIn.CreateDateTime.ToDateYYYYMMDD());
                }
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<Attendence>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Attendence>();
        }
        public List<Attendence> GetCurrentMonthAttendance(GetCurrentMonthAttendance clockIn, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserAttendance_GetByCurrentMonth";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", clockIn.UserId,DbType.Int64);
                //parameter.AddParam("@pParameterString", clockIn.ParameterString);
                parameter.AddParam("@pStartDate", clockIn.StartDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", clockIn.EndDate.ToDateYYYYMMDD());
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<Attendence>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Attendence>();
        }
        public List<Attendence> GetDatewiseAttendance(GetDatewiseAttendance clockIn, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserAttendance_GetByCurrentMonth";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAttendanceId", clockIn.AttendanceId);
                parameter.AddParam("@pUserId", clockIn.UserId, DbType.Int64);
                //parameter.AddParam("@pParameterString", clockIn.ParameterString);
                parameter.AddParam("@pStartDate", clockIn.StartDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", clockIn.EndDate.ToDateYYYYMMDD());
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<Attendence>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Attendence>();
        }
        public long ClockIn(ClockInUpdate clockIn, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAttendenceClockIn_Add";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAttendanceId", clockIn.AttendanceId);
                parameter.AddParam("@pUserId", clockIn.UserId,DbType.Int64);
                parameter.AddParam("@pPunchInLatitude", clockIn.PunchInLatitude);
                parameter.AddParam("@pPunchInLongitude", clockIn.PunchInLongitude);
                parameter.AddParam("@pPunchInLocation", clockIn.PunchInLocation);
                parameter.AddParam("@pRemarks", clockIn.Remarks);
                parameter.AddParam("@pIsActive", clockIn.IsActive);
                parameter.AddParam("@pCreateBy", clockIn.UserId);
                parameter.AddParam("@pMapKMFromHQ", clockIn.MapKMFromHQ);
                //parameter.AddParam("@pParameterString", clockIn.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    clockIn.AttendanceId = Convert.ToInt64(arrayList[0]);
                }
                return clockIn.AttendanceId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long ClockOut(ClockOutPayLoad clockout, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAttendenceClockOut_Add";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAttendanceId", clockout.AttendanceId);
                parameter.AddParam("@pUserId", clockout.UserId, DbType.Int64);
                parameter.AddParam("@pPunchOutLatitude", clockout.PunchOutLatitude);
                parameter.AddParam("@pPunchOutLongitude", clockout.PunchOutLongitude);
                parameter.AddParam("@pPunchOutLocation", clockout.PunchOutLocation);
                parameter.AddParam("@pRemarks", clockout.Remarks);
                parameter.AddParam("@pIsActive", clockout.IsActive);
                parameter.AddParam("@pUpdateBy", clockout.UserId);
                //parameter.AddParam("@pParameterString", clockout.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    clockout.AttendanceId = Convert.ToInt64(arrayList[0]);
                }
                return clockout.AttendanceId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long SendUserLocation(UserLocationSet userLocation, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserAttendanceLocation_Add";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAttendanceLocationId", userLocation.AttendanceLocationId);
                parameter.AddParam("@pUserId", userLocation.UserId,DbType.Int64);
                parameter.AddParam("@pAttendanceId", userLocation.AttendanceId);
                parameter.AddParam("@pLatitude", userLocation.Latitude);
                parameter.AddParam("@pLongitude", userLocation.Longitude);
                parameter.AddParam("@pLocation", userLocation.Location);
                //parameter.AddParam("@pParameterString", userLocation.ParameterString);
                parameter.AddParam("@pReferenceTableName", userLocation.ReferenceTableName);
                parameter.AddParam("@pReferenceId", userLocation.ReferenceId);
                parameter.AddParam("@pMapKM", userLocation.MapKM);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    userLocation.AttendanceId = Convert.ToInt64(arrayList[0]);
                }
                return userLocation.AttendanceId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<UserLocation> GetUserLocationList(UserLocationGet userLocation, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserAttendanceLocation_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAttendanceLocationId", userLocation.AttendanceLocationId);
                parameter.AddParam("@pAttendanceId", userLocation.AttendanceId);
                parameter.AddParam("@pUserId", userLocation.UserId);
                //parameter.AddParam("@pParameterString", userLocation.ParameterString);
                parameter.AddParam("@pStartDate", userLocation.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", userLocation.ToDate.ToDateYYYYMMDD());
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<UserLocation>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<UserLocation>();
        }
        public List<UserLocation> GetUserLocationListById(UserLocationUserWiseGet userLocation, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserAttendanceLocation_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAttendanceId", userLocation.AttendanceId);
                //parameter.AddParam("@pUserId", userLocation.UserId);
                //parameter.AddParam("@pParameterString", userLocation.ParameterString);
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<UserLocation>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<UserLocation>();
        }
        public List<LeaveApplication> GetLeaveApplication(LeaveApplicationListAll leaveApplication, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApplication_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeaveApplicationId", leaveApplication.LeaveApplicationId);
                parameter.AddParam("@pUserId", leaveApplication.UserId);
                parameter.AddParam("@pLeaveApprovalStatus", leaveApplication.LeaveApprovalStatus);
                parameter.AddParam("@pStartDate", leaveApplication.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", leaveApplication.ToDate.ToDateYYYYMMDD());
                //parameter.AddParam("@pParameterString", leaveApplication.ParameterString);
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<LeaveApplication>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<LeaveApplication>();
        }
        public long LeaveApplicationAdd(LeaveApplicationAddUpdate leaveApplication, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApplication_AddUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeaveApplicationId", leaveApplication.LeaveApplicationId);
                parameter.AddParam("@pUserId", leaveApplication.UserId);
                parameter.AddParam("@pLeaveApplicationDate", leaveApplication.LeaveApplicationDate);
                parameter.AddParam("@pCategoryMasterId", leaveApplication.CategoryMasterId);
                parameter.AddParam("@pDDMLeaveTypeId ", leaveApplication.DDMLeaveTypeId);
                parameter.AddParam("@pLeaveFromDate", leaveApplication.LeaveFromDate);
                parameter.AddParam("@pLeaveToDate", leaveApplication.LeaveToDate);
                parameter.AddParam("@pIsHalfDayLeave", leaveApplication.IsHalfDayLeave);                
                parameter.AddParam("@pLeaveReason", leaveApplication.LeaveReason);
                parameter.AddParam("@pCompanyMasterId", leaveApplication.CompanyMasterId);
                parameter.AddParam("@pBranchMasterId", leaveApplication.BranchMasterId);
                parameter.AddParam("@pDivisionMasterId", leaveApplication.DivisionMasterId);
                //parameter.AddParam("@pParameterString", leaveApplication.ParameterString);
                parameter.AddParam("@pSourceFormId", leaveApplication.SourceFormId > 0 ? leaveApplication.SourceFormId : 210, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    leaveApplication.LeaveApplicationId = Convert.ToInt64(arrayList[0]);
                }
                return leaveApplication.LeaveApplicationId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long LeaveApplicationDelete(LeaveApplicationDelete leaveApplication, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApplication_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeaveApplicationId", leaveApplication.LeaveApplicationId);
                parameter.AddParam("@pUserId", leaveApplication.UserId);       
                //parameter.AddParam("@pParameterString", leaveApplication.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    leaveApplication.LeaveApplicationId = Convert.ToInt64(arrayList[0]);
                }
                return leaveApplication.LeaveApplicationId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<LeaveType> GetLeaveTypeList(FixedPayloadUserId leaveType, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveType_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", leaveType.UserId);
                //parameter.AddParam("@pParameterString", leaveType.ParameterString);
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<LeaveType>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<LeaveType>();
        }
        public List<LeaveApplication> LeaveApprovalPendingGet(FixedPayloadUserId leaveApplication, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApprovalPendingGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", leaveApplication.UserId);
                //parameter.AddParam("@pParameterString", leaveApplication.ParameterString);
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<LeaveApplication>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<LeaveApplication>();
        }
        public long LeaveApplicationApproval(LeaveApplicationApproval leaveApplication, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApplication_Approval";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeaveApplicationId", leaveApplication.LeaveApplicationId);
                parameter.AddParam("@pUserId", leaveApplication.UserId);
                parameter.AddParam("@pLeaveApprovalStatus", leaveApplication.LeaveApprovalStatus);
                parameter.AddParam("@pApprovalRemarks", leaveApplication.LeaveApprovalRemarks);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                //parameter.AddParam("@pParameterString", leaveApplication.ParameterString);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    leaveApplication.LeaveApplicationId = Convert.ToInt64(arrayList[0]);
                }
                return leaveApplication.LeaveApplicationId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<UsersLastSyncLocation> GetUsersLastSyncLocation(FixedPayloadUserId usersLastSyncLocation, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsers_GetLastSyncLocation";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", usersLastSyncLocation.UserId);
               // parameter.AddParam("@pParameterString", usersLastSyncLocation.ParameterString);
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<UsersLastSyncLocation>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<UsersLastSyncLocation>();
        }

        public List<LeaveApplicationEntryList> GetLeaveApplicationEntryList(LeaveApplicationEntryGets leaveApplication, string connectionString)
        {
            DataTable dtAttendenceDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApplicationEntry_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeaveApplicationId", leaveApplication.LeaveApplicationId);
                parameter.AddParam("@pUserId", leaveApplication.UserId);
                parameter.AddParam("@pLeaveApprovalStatus", leaveApplication.LeaveApprovalStatus);
                parameter.AddParam("@pStartDate", leaveApplication.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", leaveApplication.ToDate.ToDateYYYYMMDD());
                parameter.AddParam("@pParameterString", leaveApplication.ParameterString);
                parameter.AddParam("@pSourceFormId", leaveApplication.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtAttendenceDetails, parameter);
                return dtAttendenceDetails.ConvertToList<LeaveApplicationEntryList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<LeaveApplicationEntryList>();
        }
        public List<LeaveApplication> GetLeaveApplicationEntryDetails(LeaveApplicationEntryDetailsGets leaveApplication, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLeaveApplicationEntryDetails";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pLeaveApplicationId", leaveApplication.LeaveApplicationId, DbType.Int64);
                parameter.AddParam("@pUserId", leaveApplication.UserId);
                parameter.AddParam("@pParameterString", leaveApplication.ParameterString);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<LeaveApplication>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<LeaveApplication>();
        }
        #endregion
    }
}
