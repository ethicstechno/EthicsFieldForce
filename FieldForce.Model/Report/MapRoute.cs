using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Report
{
    public class MapRouteList :FixedPayload
    {
        public long SerialNo { get; set; }
        public decimal TripLocationId { get; set; }
        public decimal TripId { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public decimal CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public string Location { get; set; }
        public string UserName { get; set; }
        public string PersonalMobileNo { get; set; }
        public string LocationTime { get; set; }
        public string TripDate { get; set; }
        public string Locationtype { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public decimal MAPKM { get; set; }
        public decimal ReadingKM { get; set; }
        public string TravelTime { get; set; }
        public string LastBatteryPercentage { get; set; }
        public string PhoneBrandName { get; set; }
        public string PhoneOSVersion { get; set; }
        public string PhoneModelNo { get; set; }
        public decimal StartReading { get; set; }
        public string StartReadingPhoto { get; set; }
        public decimal EndReading { get; set; }
        public string EndReadingPhoto { get; set; }
        public string ReferenceTableName { get; set; }
        public long ReferenceId { get; set; }
    }

    public class UserList
    {
        public decimal UserId { get; set; }
        public string UserName { get; set; }
    }

    public class MapRouteDetailsSummary : FixedPayload
    {
        public char AttendanceStatus { get; set; }
        public string AttendanceHours { get; set; }
        public string TravelTime { get; set; }
        public decimal MapKilometer { get; set; }
        public decimal ReadingKilometer { get; set; }
        public int VisitCount { get; set; }
        public int InquiryCount { get; set; }
        public int OrderCount { get; set; }
        public decimal StartReading { get; set; }
        public string StartReadingPhoto { get; set; }
        public decimal EndReading { get; set; }
        public string EndReadingPhoto { get; set; }
        public string IMEINumber { get; set; }
        public string LastLoginDateTime { get; set; }
        public string PhoneModelNo { get; set; }
        public string PhoneBrandName { get; set; }
        public string PhoneOSVersion { get; set; }
        public string LastBatteryPercentage { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public decimal CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public decimal TripLocationId { get; set; }
        public decimal TripId { get; set; }

    }

}
