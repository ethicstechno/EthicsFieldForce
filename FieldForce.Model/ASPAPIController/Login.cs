using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class Login : ResponseMessage
    {
        public string EmailId { get; set; }
        public string UserName { get; set; }
        public string UserPhoto { get; set; }
        public string MobileNo { get; set; }
        public string Password { get; set; }
        public long UserId { get; set; }
        public long ReportingToUserId { get; set; }
        public string ReportingToUserName { get; set; }
        public long LocationUpdateInterval { get; set; }
        public long TripLocationUpdateInterval { get; set; }
        public bool SaveIntervalWiseLocation { get; set; }
        public string SupportPhoneNo { get; set; }
        public long AttendanceId { get; set; }
        public bool TodayClockInDone { get; set; }
        public bool TodayClockOutDone { get; set; }
        public bool LastClockOutDone { get; set; }
        public long TripId { get; set; }
        public bool LastTripEnded { get; set; }
        public string LastLocationSyncDateTime { get; set; }
        public string LastLoginDateTime { get; set; }        
        public long ExpenseBackDateDifference { get; set; }
        public string Version { get; set; }
        public string GoogleApiKey { get; set; }
        public float HQLatitude { get; set; }
        public float HQLongitude { get; set; }


    }

    public class ChangePassword : ResponseMessage
    {
        public long UserId { get; set; }
        public string OldPassword { get; set; }
        public string NewPassword { get; set; }        
    }

    public class AppRegistration : ResponseMessage
    {
        public long CustomerRegistrationId { get; set; }
        public string CustomerName { get; set; }
        public string CustomerId { get; set; }
        public long NoofUsers { get; set; }
        public string APIHostingServer { get; set; }
        public string AppColourCode1 { get; set; }
        public string AppColourCode2 { get; set; }
        public string LogoFilePath { get; set; }
        public string LastSyncDateTime { get; set; }
        public bool IsActive { get; set; }
        public string RegistredMobileNo { get; set; }
        public long UserId { get; set; }
        public float HQLatitude { get; set; }
        public float HQLongitude { get; set; }

    }
}
