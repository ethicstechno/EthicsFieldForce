using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class Inquiry
    {
        public long InquiryId { get; set; }
        public string InquiryDate { get; set; }
        public long AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public string ContactPersonName { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
        public long CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public long InquiryMode { get; set; }
        public string InquiryModeName { get; set; }
        public decimal InquiryAmount { get; set; }
        public string Remarks { get; set; }
        public string FilePath { get; set; }
        public long InquiryStatusId { get; set; }
        public string InquiryStatusName { get; set; }
        public long UserId { get; set; }
        public string UserName { get; set; }
        public string CreateDateTime { get; set; }
        public long DistributorAccountMasterId { get; set; }
        public string DistributorAccountName { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public int ModeOfCommunication { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string DivisionName { get; set; }
        public string ParameterString { get; set; }
        public long DocumentNo { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string Status { get; set; }
        public decimal TotalQuantity { get; set; }
        public decimal ProductCount { get; set; }
        public string StatusColor { get; set; }
        public bool IsConverted { get; set; }
        public bool IsQuotationAdd { get; set; }
        public string ArchitectName { get; set; }
        public List<InquiryDetails> InquiryDetails { get; set; }
        public string? UdfColumns { get; set; }
        public string? UdfValues { get; set; }
        public string? UdfUpdateValues { get; set; }
        public Dictionary<string, object?>? UdfData { get; set; }
        public long SourceFormId { get; set; } = 212;
    }
    public class InquiryListDetails : FixedPayload
    {
        public long InquiryId { get; set; }
    }
    public class InquiryListGet : FixedPayload
    {
        public long InquiryId { get; set; }
        //public long AccountMasterId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public long StatusId { get; set; }
    }
    public class InquiryDetails
    {
        public long InquiryDetailsId { get; set; }
        public long CurentDocumentDetailsId { get; set; } = 0;
        public long InquiryId { get; set; }
        public long ProductId { get; set; }
        public string ProductName { get; set; }
        public string Unit { get; set; }
        public decimal Quantity { get; set; }
        public decimal PendingQuantity { get; set; }
        public decimal Rate { get; set; }
        public decimal Amount { get; set; }
        public string AltUnit { get; set; }
        public decimal ConversionFactor { get; set; }
        public decimal AltUnitQuantity { get; set; }
        public Int16 QuantityRoundOffType { get; set; }
        public string QuantityRoundOffTypeName { get; set; }
        public decimal PerUnitWeight { get; set; }
        public long UserId { get; set; }
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
        public string ParameterString { get; set; }

        public int VisitStatus { get; set; }
        public decimal AdditionalDiscount { get; set; }
        public decimal Discount { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal MRP { get; set; }
        public long PriceListDetailsId { get; set; }
        public string Scheme { get; set; }
        public long SchemeDetailsId { get; set; }
        public string AltUnitQty { get; set; }
        public string ImgFilePath { get; set; }
        public bool IsPriceEditable { get; set; } = false;
        public long VisitId { get; set; }
        public bool IsConverted { get; set; }
        public string ReferenceTableName { get; set; }
        public long ReferenceDetailsId { get; set; }
    }

    public class ProductEditDetails
    {        
        public long CurentDocumentDetailsId { get; set; } = 0;        
        public long ProductId { get; set; }
        public string ProductName { get; set; }
        public string Unit { get; set; }
        public decimal Quantity { get; set; }
        public decimal PendingQuantity { get; set; }
        public decimal Rate { get; set; }
        public decimal Amount { get; set; }
        public string AltUnit { get; set; }
        public decimal ConversionFactor { get; set; }
        public decimal AltUnitQuantity { get; set; }
        public Int16 QuantityRoundOffType { get; set; }
        public string QuantityRoundOffTypeName { get; set; }
        public decimal PerUnitWeight { get; set; }
        public long UserId { get; set; }
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
        public string ParameterString { get; set; }
        public int VisitStatus { get; set; }
        public decimal AdditionalDiscount { get; set; }
        public decimal Discount { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal MRP { get; set; }
        public long PriceListDetailsId { get; set; }
        public string Scheme { get; set; }
        public long SchemeDetailsId { get; set; }
        public string AltUnitQty { get; set; }
        public string ImgFilePath { get; set; }
        public bool IsPriceEditable { get; set; } = false;
        public long VisitId { get; set; }
        public string ReferenceTableName { get; set; }
        public long ReferenceDetailsId { get; set; }
        public bool IsConverted { get; set; }
    }

    public class InquiryListDelete : ResponseMessage
    {
        public long InquiryId { get; set; }
        public string Remarks { get; set; }
        public long UserId { get; set; }
        public string ParameterString { get; set; }
    }
    public class InquiryStatus
    {
        public long StatusId { get; set; }
        public string StatusName { get; set; }
    }
    public class InquiryEntryList
    {
        public long InquiryId { get; set; }
        public string InquiryDate { get; set; }
        public long AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
        public decimal InquiryAmount { get; set; }
        public long InquiryStatusId { get; set; }
        public string InquiryStatusName { get; set; }
        public decimal BranchMasterId { get; set; }
        public string BranchName { get; set; }
        public string ParameterString { get; set; }
        public long DocumentNo { get; set; }
        public string Status { get; set; }
        public string CategoryName { get; set; }
        public bool IsConverted { get; set; }

    }

    public class InquiryPendingGet
    {
        public long QuotationId { get; set; }
        public string QuotationDate { get; set; }
        public long AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public string ContactPersonName { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
        public long CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public long QuotationMode { get; set; }
        public string QuotationModeName { get; set; }
        public decimal QuotationAmount { get; set; }
        public string Remarks { get; set; }
        public string FilePath { get; set; }
        public long QuotationStatusId { get; set; }
        public string QuotationStatusName { get; set; }
        public long UserId { get; set; }
        public string UserName { get; set; }
        public string CreateDateTime { get; set; }
        public long DistributorAccountMasterId { get; set; }
        public string DistributorAccountName { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public int ModeOfCommunication { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string DivisionName { get; set; }
        public long DocumentNo { get; set; }
        public long DDMCurrencySetupId { get; set; }
        public long DDMTransactionTypeId { get; set; }
        public long ConsigneeAccountMasterId { get; set; }
        public long ShippingAddressId { get; set; }
        public string ShippingAddress { get; set; }
        public long DDMFreightTermsId { get; set; }
        public string ExpectedDispatchDate { get; set; }
        public int CreditDays { get; set; }
        public string TermsAndCondition { get; set; }
        public string ParameterString { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string Status { get; set; }
        public List<InquiryPendingGetDetails> InquiryPendingGetDetails { get; set; }

    }

    public class InquiryPendingGetDetails
    {
        public long QuotationDetailsId { get; set; }
        public long QuotationId { get; set; }
        public long ProductId { get; set; }
        public string ProductName { get; set; }
        public string Unit { get; set; }
        public decimal Quantity { get; set; }
        public decimal PendingQuantity { get; set; }
        public decimal Rate { get; set; }
        public decimal Amount { get; set; }
        public long UserId { get; set; }
        public decimal MRP { get; set; }
        public decimal Discount { get; set; }
        public decimal AdditionalDiscount { get; set; }
        public long PriceListDetailsId { get; set; }
        public long SchemeDetailsId { get; set; }
        public string Remarks { get; set; }
        public decimal DiscountAmount { get; set; }
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
        public int VisitStatus { get; set; }
        public string ParameterString { get; set; }
        public string ReferenceTableName { get; set; }
        public decimal ReferenceDetailsId { get; set; }
        public bool IsConverted { get; set; }

    }
}
