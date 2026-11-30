using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class Trip
    {
        public long TripId { get; set; }
        public long UserId { get; set; }
        public long VehicleTypeId { get; set; }
        public string VehicleTypeName { get; set; }
        public string UserName { get; set; }
        public string FromPlace { get; set; }
        public float FromPlaceLatitude { get; set; }
        public float FromPlaceLongitude { get; set; }
        public string ToPlace { get; set; }
        public float ToPlaceLatitude { get; set; }
        public float ToPlaceLongitude { get; set; }
        public long StartMeterReading { get; set; }
        public string StartMeterReadingPhoto { get; set; }
        public long EndMeterReading { get; set; }
        public string EndMeterReadingPhoto { get; set; }
        public float TotalKM { get; set; }
        public float TotalTripKM { get; set; }
        public float ActualKM { get; set; }
        public string Remarks { get; set; }
        public bool IsActive { get; set; }
        public Int16 CommandId { get; set; }
        public long CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public long UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public bool IsTripCompleted { get; set; }
        public string TripCompletionDateTime { get; set; }
        public float EndTripLatitude { get; set; }
        public float EndTripLongitude { get; set; }
        public string EndTripLocation { get; set; }
        public string TripDate { get; set; }
        public string TripTime { get; set; }
        public string TripStartDate { get; set; }
        public string TripStartTime { get; set; }
        public string TripEndDate { get; set; }
        public string TripEndTime { get; set; }
        public string TripRemarks { get; set; }
        public string ReportName { get; set; }
        public long VisitCount { get; set; }
        public bool ShowEndTripFields { get; set; }
    }

    public class TripStart : ResponseMessage
    {
        public long TripId { get; set; }
        public long UserId { get; set; }
        public long VehicleTypeId { get; set; }
        public string FromPlace { get; set; }
        public float FromPlaceLatitude { get; set; }
        public float FromPlaceLongitude { get; set; }
        public string ToPlace { get; set; }
        public float ToPlaceLatitude { get; set; }
        public float ToPlaceLongitude { get; set; }
        public long StartMeterReading { get; set; }
        public string StartMeterReadingPhoto { get; set; }
        public float TotalKM { get; set; }
        public float ActualKM { get; set; }
        public string Remarks { get; set; }
        public bool IsTripCompleted { get; set; }
        public string TripCompletionDateTime { get; set; }
        public bool IsActive { get; set; }
        public Int16 CommandId { get; set; }
        public long CreateBy { get; set; }
        public string ParameterString { get; set; }
    }

    public class TripEnd : ResponseMessage
    {
        public long TripId { get; set; }
        public long UserId { get; set; }
        public float EndTripLatitude { get; set; }
        public float EndTripLongitude { get; set; }
        public string EndTripLocation { get; set; }
        public long EndMeterReading { get; set; }
        public string EndMeterReadingPhoto { get; set; }
        public float TotalTripKM { get; set; }
        public float ActualKM { get; set; }
        public string Remarks { get; set; }
        public bool IsActive { get; set; }
        public long UpdateBy { get; set; }
        public bool IsTripCompleted { get; set; }
        public string TripCompletionDateTime { get; set; }
        public string ParameterString { get; set; }
    }

    public class TripList
    {
        public long TripId { get; set; }
        public long UserId { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }

        public string AttendanceId { get; set; }
        public string TripDate { get; set; }
        public string TotalTrips { get; set; }
        public string AttendanceStatus { get; set; }
        public string Latitude { get; set; }
        public string Longitude { get; set; }
        public float MapKm { get; set; }
        public float TotalTripKM { get; set; }
        public float ActualKm { get; set; }
        public long VisitCount { get; set; }
        public string ReportName { get; set; }
    }

    public class GetTripList
    {
        public long UserId { get; set; }
        public long TripId { get;  set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }

    }
    public class TripListByAttendanceId
    {
        public long AttendanceId { get; set; }

    }
    public class VehicleType
    {
        public long VehicleTypeId { get; set; }
        public string VehicleTypeName { get; set; }
        public long UserId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long CityId { get; set; }
    }

    public class GetVehicleTypeList
    {
        public long VehicleTypeId { get; set; }

    }

    public class TripLocation : ResponseMessage
    {
        public long TripLocationId { get; set; }
        public long TripId { get; set; }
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
        public string ReferenceTableName { get; set; }
        public long ReferenceId { get; set; }
        public decimal MapKM { get; set; }
    }
    public class GetUserTripLocationList : ResponseMessage
    {
        public long TripLocationId { get; set; }
        public long TripId { get; set; }
        public long UserId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }        
    }

    public class TourPlan : ResponseMessage
    {
        public long TourPlanId { get; set; }
        public long UserId { get; set; }
        public string PlanDate { get; set; }
        public string DayName { get; set; }
        public long CityId { get; set; }
        public string CityStateCountry { get; set; }
        public long AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public string Purpose { get; set; }
        public string Remarks { get; set; }       
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public long DocumentNo { get; set; }
        public string ParameterString { get; set; }
        public string ReportName { get; set; }
    }
    public class TourPlanGet : ResponseMessage
    {
        public long TourPlanId { get; set; }
        public long UserId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string ParameterString { get; set; }
    }
}
