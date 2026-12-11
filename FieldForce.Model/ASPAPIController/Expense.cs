using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class Expense : ResponseMessage
    {
        public long ExpenseId { get; set; }
        public long UserId { get; set; }
        public long AttendanceId { get; set; }
        public string UserName { get; set; }
        public string ExpenseDate { get; set; }
        public string DocumentDate { get; set; }
        public long CityId { get; set; }
        public long CityCategoryId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long ControlModeId { get; set; }
        public long VehicleTypeId { get; set; }
        public float EligibleAmount { get; set; }
        public float ApprovedAmount { get; set; }
        public float MapKm { get; set; }
        public float ExpenseAmount { get; set; }
        public float ActualKm { get; set; }
        public string Remarks { get; set; }
        public string DocumentPath { get; set; }
        public long StatusId { get; set; }
        public bool IsExpenseApprovedFirst { get; set; }
        public string ExpenseApprovedDateFirst { get; set; }
        public long ExpenseApprovedByFirst { get; set; }
        public float FinalAmount { get; set; }
        public bool IsExpenseRejectedFirst { get; set; }
        public string ExpenseRejectedDateFirst { get; set; }
        public long ExpenseRejectedByFirst { get; set; }
        public string ExpenseRejectionRemarksFirst { get; set; }
        public bool IsExpenseApprovedSecond { get; set; }
        public string ExpenseApprovedDateSecond { get; set; }
        public long ExpenseApprovedBySecond { get; set; }
        public bool IsExpenseRejectedSecond { get; set; }
        public string ExpenseRejectedDateSecond { get; set; }
        public long ExpenseRejectedBySecond { get; set; }
        public string ExpenseRejectionRemarksSecond { get; set; }
        public string ExpenseRejectRemarks { get; set; }
        public long TripId { get; set; }
        public string CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public string UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public long DeleteBy { get; set; }
        public string DeleteDateTime { get; set; }
        public string ExpenseTypeName { get; set; }
        public string ControlModeName { get; set; }
        public string VehicleTypeName { get; set; }
        public string CityCategoryName { get; set; }
        public string CategoryName { get; set; }
        public long CategoryMasterId { get; set; }
        public string ExpenseFinalApprovedStatus { get; set; }
        public string ExpenseFinalRejectedStatus { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string ExpenseStatusName { get; set; }
        public string CityName { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string DivisionName { get; set; }
        public string FilePath1 { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public long DocumentNo { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string Status { get; set; }
        public string StatusColor { get; set; }
        public string ReportName { get; set; }
    }

    public class ExpenseEntryList
    {
        public long ExpenseId { get; set; }
        public long UserId { get; set; }        
        public string UserName { get; set; }
        public string ExpenseDate { get; set; }
        public string CityName { get; set; }
        public string ExpenseTypeName { get; set; }
        public string ExpenseStatusName { get; set; }
        public float EligibleAmount { get; set; }
        public float ExpenseAmount { get; set; }
        public string BranchName { get; set; }
        public long DocumentNo { get; set; }
        public string CityCategoryName { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string Status { get; set; }
        public string StatusColor { get; set; }
    }
    public class ExpenseDetails
    {
        public long ExpenseId { get; set; }
        public long UserId { get; set; }
        public long AttendanceId { get; set; }
        public string UserName { get; set; }
        public string ExpenseDate { get; set; }
        public long CityId { get; set; }
        public long CityCategoryId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long ControlModeId { get; set; }
        public long VehicleTypeId { get; set; }
        public float EligibleAmount { get; set; }
        public float ApprovedAmount { get; set; }
        public float MapKm { get; set; }
        public float ExpenseAmount { get; set; }
        public float ActualKm { get; set; }
        public string Remarks { get; set; }
        public string DocumentPath { get; set; }
        public long StatusId { get; set; }
        public bool IsExpenseApprovedFirst { get; set; }
        public string ExpenseApprovedDateFirst { get; set; }
        public long ExpenseApprovedByFirst { get; set; }
        public float FinalAmount { get; set; }
        public bool IsExpenseRejectedFirst { get; set; }
        public string ExpenseRejectedDateFirst { get; set; }
        public long ExpenseRejectedByFirst { get; set; }
        public string ExpenseRejectionRemarksFirst { get; set; }
        public bool IsExpenseApprovedSecond { get; set; }
        public string ExpenseApprovedDateSecond { get; set; }
        public long ExpenseApprovedBySecond { get; set; }
        public bool IsExpenseRejectedSecond { get; set; }
        public string ExpenseRejectedDateSecond { get; set; }
        public long ExpenseRejectedBySecond { get; set; }
        public string ExpenseRejectionRemarksSecond { get; set; }
        public string ExpenseRejectRemarks { get; set; }
        public long TripId { get; set; }
        public string CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public string UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public long DeleteBy { get; set; }
        public string DeleteDateTime { get; set; }
        public string ExpenseTypeName { get; set; }
        public string ControlModeName { get; set; }
        public string VehicleTypeName { get; set; }
        public string CityCategoryName { get; set; }
        public string ExpenseFinalApprovedStatus { get; set; }
        public string ExpenseFinalRejectedStatus { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string ExpenseStatusName { get; set; }
        public string CityName { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string DivisionName { get; set; }
        public string FilePath1 { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public long DocumentNo { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string Status { get; set; }
    }
    public class ExpenseInsertupdate : ResponseMessage
    {
        public long ExpenseId { get; set; }
        public long UserId { get; set; }
        public long AttendanceId { get; set; }
        public string ExpenseDate { get; set; }
        public long CityId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long ControlModeId { get; set; }
        public long VehicleTypeId { get; set; }
        public float EligibleAmount { get; set; }
        public float MapKm { get; set; }
        public float ExpenseAmount { get; set; }
        public float ActualKm { get; set; }
        public string Remarks { get; set; }
        public string DocumentPath { get; set; }
        public long StatusId { get; set; }
        public long TripId { get; set; }
        public string CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public string ExpenseFinalApprovedStatus { get; set; }
        public string ExpenseFinalRejectedStatus { get; set; }
        public string FilePath1 { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
       // public string ParameterString { get; set; }
        public long CategoryMasterId { get; set; }
        public long SourceFormId { get; set; } = 207;
    }
    public class ExpenseGets
    {
        public long UserId { get; set; }
        public long ExpenseId { get; set; }
        public long StatusId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
    }
    public class ExpenseEntryGets : FixedPayload
    {
        public long ExpenseId { get; set; }
        public long StatusId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
      

    }

    public class ExpenseFilterModel : FixedPayload
    {
        public long ExpenseId { get; set; }
        public long StatusId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public long CategoryMasterId { get; set; }
        public bool Cardview { get; set; }
    }
    public class ExpenseEntryDetailsGets : FixedPayload
    {
        public long ExpenseId { get; set; }        
    }
    public class CityCategory
    {
        public long CityCategoryId { get; set; }
        public string CityCategoryName { get; set; }
        public long UserId { get; set; }
    }
    public class CityCategoryGet
    {
        public long UserId { get; set; }
        public long CityCategoryId { get; set; }
        //public long CategoryMasterId { get; set; }
    }
    public class ExpenseType
    {
        public long ExpenseTypeId { get; set; }
        public string ExpenseTypeName { get; set; }
        public long ControlModeId { get; set; }
        public string ControlModeName { get; set; }
        public long VehicleTypeId { get; set; }
        public string VehicleTypeName { get; set; }
        public long UserId { get; set; }
        public long CityId { get; set; }
        public bool IsAttachmentRequired { get; set; }
        public string TotalTrips { get; set; }
        public float MapKm { get; set; }
        public float ActualKm { get; set; }
        public float EligibleAmount { get; set; }
        public float ExpenseAmount { get; set; }
        public string ExpenseDate { get; set; }


    }
    public class ControlMode
    {
        public long ControlModeId { get; set; }
        public string ControlModeName { get; set; }
        public long UserId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long CityId { get; set; }
    }
    public class ControlModeGet
    {
        public long UserId { get; set; }
        public long CityId { get; set; }
        public long ExpenseTypeId { get; set; }
    }
    public class ExpenseStatus
    {
        public long ExpenseStatusId { get; set; }
        public string ExpenseStatusName { get; set; }
    }
    public class ExpenseStatusGet
    {
        public long ExpenseStatusId { get; set; }        
    }
    public class VehicleTypeGet
    {
        public long UserId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long CityId { get; set; }
    }
    public class TripExpense
    {
        public long UserId { get; set; }
        public long CityId { get; set; }
        public long CityCategoryId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long ControlModeId { get; set; }
        public long VehicleTypeId { get; set; }
        public string TotalTrips { get; set; }
        public float MapKm { get; set; }
        public float TotalTripKM { get; set; }
        public float ActualKm { get; set; }
        public float Limit { get; set; }
        public float TotalLimit { get; set; }
        public float EligibleAmount { get; set; }
        public float ExpenseAmount { get; set; }
        public float ApprovedAmount { get; set; }
        public string UserName { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string CityCategoryName { get; set; }
        public string ExpenseTypeName { get; set; }
        public string ControlModeName { get; set; }
        public string VehicleTypeName { get; set; }
        public string ExpenseDate { get; set; }
        public string ReportName { get; set; }

    }
    public class TripExpenseGet
    {
        public long UserId { get; set; }
        public long CityId { get; set; }
        public long CityCategoryId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long ControlModeId { get; set; }
        public long VehicleTypeId { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
    }
    public class TripExpenseLimitGet
    {
        public long UserId { get; set; }
        public long CityId { get; set; }
        public long CityCategoryId { get; set; }
        public long ExpenseTypeId { get; set; }
        public long ControlModeId { get; set; }
        public long VehicleTypeId { get; set; }
        public string ExpenseDate { get; set; }
    }
    public class ExpenseListDelete : ResponseMessage
    {
        public long ExpenseId { get; set; }
        public string Remarks { get; set; }
        public long UserId { get; set; }
        //public string ParameterString { get; set; }
    }
    public class ApproveExpense : ResponseMessage
    {
        public long ExpenseId { get; set; }
        public string Remarks { get; set; }
        public float ApprovedAmount { get; set; }
        public long UserId { get; set; }
       // public string CategoryMasterId { get; set; }
        //public string ParameterString { get; set; }
    }
    public class RejectExpense : ResponseMessage
    {
        public long ExpenseId { get; set; }
        public string ExpenseRejectRemarks { get; set; }
        public long UserId { get; set; }
        //public string ParameterString { get; set; }
        //public string CategoryMasterId { get; set; }
    }
    public class ExpenseTypeGet
    {
        public long UserId { get; set; }
        public long CityId { get; set; }
        public string ExpenseDate { get; set; }        
    }    
    public class ExpenseCity
    {
        public long StateId { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
        public long UserId { get; set; }
        public string ExpenseDate { get; set; }
    }
    public class ExpenseCityGet
    {
        public string ExpenseDate { get; set; }
        public long UserId { get; set; }
    }

}
