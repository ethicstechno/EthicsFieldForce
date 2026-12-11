using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class VisitMaster : ResponseMessage
    {
        public Int64 VisitId { get; set; }
        public Int64 CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public Int64 AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public Int64 CityId { get; set; }
        public string CityName { get; set; }
        public string ContactPersonName { get; set; }
        public string VisitDetails { get; set; }
        public string NextVisitDateTime { get; set; }
        public string NextVisitSubject { get; set; }
        public string Remakrs { get; set; }
        public string FilePath { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public Int64 TripId { get; set; }
        public Int64 DayLogId { get; set; }
        public Int64 PreviousVisitId { get; set; }
        public float MapKM { get; set; }
        public bool IsActive { get; set; }
        public Int64 CommandId { get; set; }
        public Int64 CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public Int64 UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public Int64 Deleteby { get; set; }
        public string DeleteDateTime { get; set; }
        public Int64 UserId { get; set; }
        public string VisitDate { get; set; }
        public string VisitTime { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string NextVisitDate { get; set; }
        public string NextVisitTime { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public decimal DDMVisitTypeId { get; set; }
        public int ModeOfCommunication { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public int VisitStatus { get; set; }
        public decimal DDMStageId { get; set; }
        public string SelfieFilePath { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string DivisionName { get; set; }
        public string DMDStageName { get; set; }
        public string DMDVisitTypeName { get; set; }
        public List<VisitDetails> VisitDetail { get; set; }

    }
    public class VisitMasterInsertUpdate  : ResponseMessage
    {
        public Int64 VisitId { get; set; }
        public Int64 CategoryMasterId { get; set; }
        public Int64 AccountMasterId { get; set; }        
        public Int64 CityId { get; set; }        
        public string ContactPersonName { get; set; }
        public string VisitDetails { get; set; }
        public string NextVisitDateTime { get; set; }
        public string NextVisitSubject { get; set; }
        public string Remakrs { get; set; }        
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public Int64 TripId { get; set; }
        public Int64 DayLogId { get; set; }
        public Int64 PreviousVisitId { get; set; }
        public float MapKM { get; set; }
        public Int64 UserId { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public decimal DDMVisitTypeId { get; set; }
        public int ModeOfCommunication { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public int VisitStatus { get; set; }
        public decimal DDMStageId { get; set; }
        public string SelfieFilePath { get; set; }
        public string FilePath { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public string ParameterString { get; set; }
        public string ArchitectName { get; set; }
        public List<VisitDetails> VisitDetail { get; set; }
        public long SourceFormId { get; set; } = 205;
    }
    public class Visit : ResponseMessage
    {
        public Int64 VisitId { get; set; }
        public Int64 CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public Int64 AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public Int64 CityId { get; set; }
        public string CityName { get; set; }
        public string ContactPersonName { get; set; }
        public string VisitDetails { get; set; }
        public string NextVisitDateTime { get; set; }
        public string NextVisitSubject { get; set; }
        public string Remakrs { get; set; }
        public string FilePath { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public Int64 TripId { get; set; }
        public Int64 DayLogId { get; set; }
        public Int64 PreviousVisitId { get; set; }
        public float MapKM { get; set; }
        public bool IsActive { get; set; }
        public Int64 CommandId { get; set; }
        public Int64 CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public Int64 UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public Int64 Deleteby { get; set; }
        public string DeleteDateTime { get; set; }
        public Int64 UserId { get; set; }
        public string VisitDate { get; set; }
        public string VisitTime { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string NextVisitDate { get; set; }
        public string NextVisitTime { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public decimal DDMVisitTypeId { get; set; }
        public int ModeOfCommunication { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public int VisitStatus { get; set; }
        public decimal DDMStageId { get; set; }
        public string SelfieFilePath { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string DivisionName { get; set; }
        public string DMDStageName { get; set; }
        public string DMDVisitTypeName { get; set; }
        public long DocumentNo { get; set; }
        public string ParameterString { get; set; }
    }

    public class VisitListDetails : ResponseMessage
    {
        public Int64 VisitId { get; set; }
        public Int64 CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public Int64 AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public Int64 CityId { get; set; }
        public string CityName { get; set; }
        public string ContactPersonName { get; set; }
        public string VisitDetails { get; set; }
        public string NextVisitDateTime { get; set; }
        public string NextVisitSubject { get; set; }
        public string Remakrs { get; set; }
        public string FilePath { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public Int64 TripId { get; set; }
        public Int64 DayLogId { get; set; }
        public Int64 PreviousVisitId { get; set; }
        public float MapKM { get; set; }
        public bool IsActive { get; set; }
        public Int64 CommandId { get; set; }
        public Int64 CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public Int64 UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public Int64 Deleteby { get; set; }
        public string DeleteDateTime { get; set; }
        public Int64 UserId { get; set; }
        public string VisitDate { get; set; }
        public string VisitTime { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string NextVisitDate { get; set; }
        public string NextVisitTime { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public decimal DDMVisitTypeId { get; set; }
        public int ModeOfCommunication { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public int VisitStatus { get; set; }
        public decimal DDMStageId { get; set; }
        public string SelfieFilePath { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string DivisionName { get; set; }
        public string DMDStageName { get; set; }
        public string DMDVisitTypeName { get; set; }
        public long DocumentNo { get; set; }
        public string ParameterString { get; set; }
        public string ArchitectName { get; set; }
        public List<ListInquiry> listInquiryFilter { get; set; }
    }

    public class VisitReportListALL : ResponseMessage
    {
        public string VisitDate { get; set; }
        public string VisitTime { get; set; }
        public string CategoryName { get; set; }
        public string AccountCategoryName { get; set; }
        public float MapKM { get; set; }
        public string AccountName { get; set; }
        public string CityName { get; set; }
        public long DocumentNo { get; set; }
        public string ContactPersonName { get; set; }
        public Int64 VisitId { get; set; }
        public Int64 TripId { get; set; }
        public Int64 DayLogId { get; set; }
        public Int64 PreviousVisitId { get; set; }
        public Int64 UserId { get; set; }
        public Int64 AccountMasterId { get; set; }
    }

    public class VisitGetList : FixedPayload
    {
        public long VisitId { get; set; }
        public long VisitTypeId { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }

    }

    public class VisittListDetailsGet : FixedPayload
    {
        public long VisitId { get; set; }
    }

    public class VisitFromPlace : FixedPayload
    {
        public Int64 TripId { get; set; }
        public Int64 DayLogId { get; set; }
        public string TripFromPlace { get; set; }
        public float TripFromPlaceLatitude { get; set; }
        public float TripFromPlaceLongitude { get; set; }
        public Int64 TripVehicleTypeId { get; set; }
        public string TripVehicleTypeName { get; set; }
        public Int64 TripStartMeterReading { get; set; }
        public string TripStartMeterReadingPhoto { get; set; }
        public Int64 PreviousVisitId { get; set; }
        public string FromPlace { get; set; }
        public float FromPlaceLatitude { get; set; }
        public float FromPlaceLongitude { get; set; } 

    }

    public class VisitAccountMaster
    {
        public Int64 AccountMasterId { get; set; }
        public Int64 CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public string AccountName { get; set; }
        public Int64 CityId { get; set; }
        public string CityName { get; set; }
        public string PhoneNo { get; set; }
        public string Email { get; set; }
        public string ContactPersonName { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public bool IsActive { get; set; }
        public Int64 UserId { get; set; }
        public Int64 ReportSetupId { get; set; }
        public string ReportName { get; set; }
        public string APIName { get; set; }
        public string StoreProcedureName { get; set; }
        public string ReportGroupBy { get; set; }
        public string Filter { get; set; }
        public string ParameterString { get; set; }

    }

    public class VisitAccountMasterGet : FixedPayload
    {
        //public Int64 AccountMasterId { get; set; }        
        public float Latitude { get; set; }
        public float Longitude { get; set; }
    }
    public class VisitDetails : ResponseMessage
    {
        public long VisitDetailsId { get; set; }
        public decimal VisitId { get; set; }
        public string TableName { get; set; }
        public decimal ReferenceId { get; set; }
        public string Remarks { get; set; }
        public decimal EditUserMasterId { get; set; }
        public string EditVersion { get; set; }
        public long UserId { get; set; }
        public string ParameterString { get; set; }
    }
    public class ListInquiryFilter : FixedPayload
    {
        public Int64 CategoryMasterId { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }       
        //public Int64 AccountMasterId { get; set; }
    }
    public class ListInquiry
    {
        public int Select { get; set; }
        public decimal DocumentDetailsId { get; set; }
        public decimal DocumentId { get; set; }
        public int DocumentMode { get; set; }
        public Int64 CategoryMasterId { get; set; }
        public string DocumentDate { get; set; }
        public decimal ProductId { get; set; }
        public decimal Quantity { get; set; }
        public decimal Rate { get; set; }
        public decimal Amount { get; set; }
        public string CategoryName { get; set; }
        public string ProductName { get; set; }
        public long DocumentNo { get; set; }
        public string TableName { get; set; }

    }

    public class VisitDetailsDelete : ResponseMessage
    {
        public long VisitDetailsId { get; set; }
        public long VisitId { get; set; }        
        public long UserId { get; set; }
        public string ParameterString { get; set; }
    }

    public class VisitDelete : ResponseMessage
    {        
        public long VisitId { get; set; }
        public long UserId { get; set; }
        public string ParameterString { get; set; }
    }

}
