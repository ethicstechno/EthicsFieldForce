using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class Attendence
    {
        public long AttendanceId { get; set; }
        public long UserId { get; set; }
        public string PunchInDateTime { get; set; }
        public float PunchInLatitude { get; set; }
        public float PunchInLongitude { get; set; }
        public string PunchInLocation { get; set; }
        public string PunchOutDateTime { get; set; }
        public float PunchOutLatitude { get; set; }
        public float PunchOutLongitude { get; set; }
        public string PunchOutLocation { get; set; }
        public string AttendanceStatus { get; set; }
        public string Remarks { get; set; }
        public float MapKMFromHQ { get; set; }
        public bool IsActive { get; set; }
        public Int16 CommandId { get; set; }
        public long CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public bool Success { get; set; }
        public string PunchInDate { get; set; }
        public string PunchInTime { get; set; }
        public string PunchOutTime { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string LastSyncLocation { get; set; }
        public string LastSyncDateTime { get; set; }
        public string ReportName { get; set; }
    }

    public class GetCurrentMonthAttendance
    {
        public long UserId { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }

    }
    public class GetDatewiseAttendance
    {
        public long UserId { get; set; }
        public long AttendanceId { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }

    }
    public class GetTodayAttendance
    {
        public long UserId { get; set; }
        public string CreateDateTime { get; set; }
      
    }
    public class ClockIn : ResponseMessage
    {
        public long AttendanceId { get; set; }
        public long UserId { get; set; }
        public string PunchInDateTime { get; set; }
        public float PunchInLatitude { get; set; }
        public float PunchInLongitude { get; set; }
        public string PunchInLocation { get; set; }
        public char AttendanceStatus { get; set; }
        public string Remarks { get; set; }
        public float MapKMFromHQ { get; set; }
        public bool IsActive { get; set; }
        public Int16 CommandId { get; set; }
        public long CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public string ParameterString { get; set; }
    }

    public class ClockInUpdate : ResponseMessage
    {
        public long AttendanceId { get; set; }
        public long UserId { get; set; }
        public float PunchInLatitude { get; set; }
        public float PunchInLongitude { get; set; }
        public string PunchInLocation { get; set; }
        public string Remarks { get; set; }
        public float MapKMFromHQ { get; set; }
        public bool IsActive { get; set; }        
    }

    public class ClockOut : ResponseMessage
    {
        public long AttendanceId { get; set; }
        public long UserId { get; set; }
        public string PunchOutDateTime { get; set; }
        public float PunchOutLatitude { get; set; }
        public float PunchOutLongitude { get; set; }
        public string PunchOutLocation { get; set; }
        public char AttendanceStatus { get; set; }
        public string Remarks { get; set; }
        public bool IsActive { get; set; }
        public Int16 CommandId { get; set; }
        public long UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }       
        public string ParameterString { get; set; }
    }

    public class ClockOutPayLoad : ResponseMessage
    {
        public long AttendanceId { get; set; }
        public long UserId { get; set; }
        public float PunchOutLatitude { get; set; }
        public float PunchOutLongitude { get; set; }
        public string PunchOutLocation { get; set; }        
        public string Remarks { get; set; }
        public bool IsActive { get; set; }       
        public long UpdateBy { get; set; }
    }

    public class UserLocation : ResponseMessage
    {
        public long AttendanceLocationId { get; set; }
        public long AttendanceId { get; set; }
        public long UserId { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string CreateDateTime { get; set; }
        public string UserName { get; set; }
        public string LocationTime { get; set; }
        public string ParameterString { get; set; }
        public string ReportName { get; set; }
    }

    public class UserLocationUserWiseGet
    {        
        public long AttendanceId { get; set; }        
    }

    public class UserLocationSet : ResponseMessage
    {
        public long AttendanceLocationId { get; set; }
        public long AttendanceId { get; set; }
        public long UserId { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public string ReferenceTableName { get; set; }
        public long ReferenceId { get; set; }
        public decimal MapKM { get; set; }
    }

    public class UserLocationGet
    {
        public long AttendanceLocationId { get; set; }
        public long UserId { get; set; }
        public long AttendanceId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
    }

    public class LeaveApplication : ResponseMessage
    {
        public long LeaveApplicationId { get; set; }
        public long UserId { get; set; }
        public string UserName { get; set; }
        public string LeaveApplicationDate { get; set; }
        public long CategoryMasterId { get; set; }
        public long DDMLeaveTypeId { get; set; }
        public string LeaveTypeName { get; set; }
        public string CategoryName { get; set; }
        public string LeaveFromDate { get; set; }
        public string LeaveToDate { get; set; }
        public float TotalLeaveDays { get; set; }
        public bool IsHalfDayLeave { get; set; }
        public string LeaveReason { get; set; }
        public long ReportingToUserId { get; set; }
        public string ReportingToUserName { get; set; }
        public string CreateDateTime { get; set; }
        public long LeaveApprovalStatus { get; set; }
        public string LeaveApprovalStatusName { get; set; }
        public string LeaveApprovalDateTime { get; set; }
        public string LeaveApprovalRemarks { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public long DocumentNo { get; set; }
        public string ParameterString { get; set; }
        public long CompanyMasterId { get; set; }
        public long BranchMasterId { get; set; }
        public long DivisionMasterId { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string Status { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string DivisionName { get; set; }
        public string StatusColor { get; set; }
    }

    public class LeaveApplicationListAll
    {
        public long UserId { get; set; }
        public long LeaveApplicationId { get; set; }
        public long LeaveApprovalStatus { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
    }

    public class LeaveApplicationDelete : ResponseMessage
    {
        public long LeaveApplicationId { get; set; }
        public long UserId { get; set; }        
    }

    public class LeaveApplicationAddUpdate : ResponseMessage
    {
        public long LeaveApplicationId { get; set; }
        public long UserId { get; set; }      
        public string LeaveApplicationDate { get; set; }
        public long CategoryMasterId { get; set; }
        public long DDMLeaveTypeId { get; set; }
        public string LeaveTypeName { get; set; }
        public string LeaveFromDate { get; set; }
        public string LeaveToDate { get; set; }      
        public bool IsHalfDayLeave { get; set; }
        public string LeaveReason { get; set; }
        public long CompanyMasterId { get; set; }
        public long BranchMasterId { get; set; }
        public long DivisionMasterId { get; set; }
        public long SourceFormId { get; set; } = 210;
    }

    public class LeaveApplicationApproval : ResponseMessage
    {
        public long LeaveApplicationId { get; set; }
        public long UserId { get; set; }
        public long LeaveApprovalStatus { get; set; }
        public string LeaveApprovalRemarks { get; set; }
    }


    public class UsersLastSyncLocation : ResponseMessage
    {
        public long AttendanceId { get; set; }
        public long TripId { get; set; }
        public long UserId { get; set; }
        public float LastSyncLatitude { get; set; }
        public float LastSyncLongitude { get; set; }
        public string LastSyncLocation { get; set; }
        public string LastSyncDateTime { get; set; }
        public long AttendanceLocationInterval { get; set; }
        public string LastAttendanceLocationDateTime { get; set; }
        public long TripLocationInterval { get; set; }
        public string LastTripLocationDateTime { get; set; }
        public bool SaveIntervalWiseLocation { get; set; }
        public bool StopBackgroundService { get; set; }
        public string ParameterString { get; set; }
        public string TodayClockInDone { get; set; }
        public string TodayClockOutDone { get; set; }
        public bool AutoPunchOutFlag { get; set; }
        public string AutoPunchOutTime { get; set; }
        public string ReferenceTableName { get; set; }
        public long ReferenceId { get; set; }
    }

    public class LeaveType:FixedPayload
    {

        public long UserId { get; set; }
        public long CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public float LeaveBalance { get; set; }

    }
    public class LeaveApplicationEntryGets : FixedPayload
    {
        public long LeaveApplicationId { get; set; }
        //public long UserId { get; set; }
        public string LeaveApprovalStatus { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public long StatusId { get; set; }
    }
    public class LeaveApplicationEntryList
    {
        public long LeaveApplicationId { get; set; }
        public long UserId { get; set; }
        public string UserName { get; set; }
        public string LeaveApplicationDate { get; set; }
        public long CategoryMasterId { get; set; }
        public long DDMLeaveTypeId { get; set; }
        public string LeaveTypeName { get; set; }
        public string CategoryName { get; set; }        
        public string BranchName { get; set; }
        public string LeaveFromDate { get; set; }
        public string LeaveToDate { get; set; }
        public float TotalLeaveDays { get; set; }
        public string LeaveApprovalStatusName { get; set; }
        public string Status { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public long DocumentNo { get; set; }
        public string ParameterString { get; set; }

    }
    public class LeaveApplicationEntryDetailsGets : FixedPayload
    {
        public long LeaveApplicationId { get; set; }
    }
}
