using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Expenses
{
    public class ExpenseGet
    {
        public int UserId { get; set; }
        public string StartDate { get; set; }
        public string Enddate { get; set; }
        public int EntryUserId { get; set; }
        public int UserIdFilter { get; set; }
        public decimal CompanyMasterId { get; set; }
        public string CompanyName { get; set; }
    }

    public class ExpenseList
    {
        public decimal ExpenseId { get; set; }
        public decimal UserId { get; set; }
        public decimal CityId { get; set; }
        public decimal ExpenseTypeId { get; set; }
        public decimal ControlModeId { get; set; }
        public decimal CityCategoryId { get; set; }
        public decimal VehicleTypeId { get; set; }
        public decimal EligibleAmount { get; set; }
        public decimal MapKm { get; set; }
        public decimal ExpenseAmount { get; set; }
        public decimal ActualKm { get; set; }
        public string Remarks { get; set; }
        public string DocumentPath { get; set; }
        public string ExpenseStatusName { get; set; }
        public decimal ApprovedAmount { get; set; }
        public string ExpenseDate { get; set; }
        public string ExpenseFinalApprovedStatus { get; set; }
        public string ExpenseFinalRejectedStatus { get; set; }
        public string UserName { get; set; }
        public string PersonalMobileNo { get; set; }
        public string CompanyMobileNo { get; set; }
        public string CreateDateTime { get; set; }
        public string ExpenseApprovedDateFirst { get; set; }
        public string ExpenseTypeName { get; set; }
        public string VehicleTypeName { get; set; }
        public string ControlModeName { get; set; }
        public string CityName { get; set; }
        public string CityCategoryName { get; set; }
        public string ExpenseRaisedBy { get; set; }
        public string UserCategoryGradeName { get; set; }
        public decimal AttendanceID { get; set; }
        public bool AttendanceAvailable { get; set; }
        public string AttendanceStatus { get; set; }
        public decimal VisitCount { get; set; }
        public string EntryDate { get; set; }
        public string FilePath1 { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }

    }

    public class SearchModelCommunication
    {
        public string ParameterString { get; set; }
        public decimal LoginUserMasterId { get; set; }
        public int notificationType { get; set; }
    }

    public class ExpenseApprove
    {
        public decimal ExpenseId { get; set; }
        public decimal UserId { get; set; }
        public decimal ApprovedAmount { get; set; }
        public string Remarks { get; set; }
        public bool IsApprove { get; set; }        
    }

    public class ExpenseApproveAttendance
    {
        public decimal AttendanceID { get; set; }        
    }

    public class ExpenseApproveAttendanceList
    {
        public long SerialNo { get; set; }
        public long TripId { get; set; }
        public long UserId { get; set; }
        public long VehicleTypeId { get; set; }
        public string FromPlace { get; set; }
        public decimal FromPlaceLatitude { get; set; }
        public decimal FromPlaceLongitude { get; set; }
        public long StartMeterReading { get; set; }
        public string StartMeterReadingPhoto { get; set; }
        public string ToPlace { get; set; }
        public decimal ToPlaceLatitude { get; set; }
        public decimal ToPlaceLongitude { get; set; }
        public long EndMeterReading { get; set; }
        public string EndMeterReadingPhoto { get; set; }
        public decimal EndTripLatitude { get; set; }
        public decimal EndTripLongitude { get; set; }
        public string EndTripLocation { get; set; }
        public decimal TotalKM { get; set; }
        public decimal TotalTripKm { get; set; }
        public decimal ActualKm { get; set; }
        public string Remarks { get; set; }
        public bool IsActive { get; set; }
        public long CreateBy { get; set; }
        public bool IsTripCompleted { get; set; }
        public string TripStatus { get; set; }        
        public string VehicleTypeName { get; set; }
        public string UserName { get; set; }
        public string PersonalMobileNo { get; set; }
        public string CreateDateTime { get; set; }
        public string TripCompletionDateTime { get; set; }
        public string TripDate { get; set; }
        public string TripTime { get; set; }
        public string EndTime { get; set; }
       
    }

    public class ExpenseApproveResponse
    {
        public decimal ExpenseId { get; set; }
        public decimal UserId { get; set; }
        public decimal ApprovedAmount { get; set; }
        public string Remarks { get; set; }
        public bool IsApprove { get; set; }
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
    }
}
