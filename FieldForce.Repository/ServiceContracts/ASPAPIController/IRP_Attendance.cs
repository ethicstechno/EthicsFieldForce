using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_Attendance
    {
        public List<Attendence> GetTodayAttendance(GetTodayAttendance clockIn, string connectionString);
        public List<Attendence> GetCurrentMonthAttendance(GetCurrentMonthAttendance clockIn, string connectionString);
        public List<Attendence> GetDatewiseAttendance(GetDatewiseAttendance clockIn, string connectionString);
        public long ClockIn(ClockInUpdate clockIn, string connectionString);
        public long ClockOut(ClockOutPayLoad clockout, string connectionString);
        public long SendUserLocation(UserLocationSet userLocation, string connectionString);
        public List<UserLocation> GetUserLocationList(UserLocationGet userLocation, string connectionString);
        public List<UserLocation> GetUserLocationListById(UserLocationUserWiseGet userLocation, string connectionString);
        public List<LeaveApplication> GetLeaveApplication(LeaveApplicationListAll leaveApplication, string connectionString);
        public long LeaveApplicationAdd(LeaveApplicationAddUpdate leaveApplication, string connectionString);
        public long LeaveApplicationDelete(LeaveApplicationDelete leaveApplication, string connectionString);
        public List<LeaveType> GetLeaveTypeList(FixedPayloadUserId leaveType, string connectionString);
        public List<LeaveApplication> LeaveApprovalPendingGet(FixedPayloadUserId leaveApplication, string connectionString);
        public long LeaveApplicationApproval(LeaveApplicationApproval leaveApplication, string connectionString);
        public List<UsersLastSyncLocation> GetUsersLastSyncLocation(FixedPayloadUserId usersLastSyncLocation, string connectionString);
        public List<LeaveApplicationEntryList> GetLeaveApplicationEntryList(LeaveApplicationEntryGets leaveApplication, string connectionString);
        public List<LeaveApplication> GetLeaveApplicationEntryDetails(LeaveApplicationEntryDetailsGets leaveApplication, string connectionString);
    }
}
