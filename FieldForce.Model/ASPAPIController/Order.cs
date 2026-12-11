using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class OrderSearchList
    {
        public long OrderId { get; set; }
        public string OrderDate { get; set; }
        public long AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public string ContactPersonName { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
        public long CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public long OrderMode { get; set; }
        public string OrderModeName { get; set; }
        public decimal OrderAmount { get; set; }
        public string Remarks { get; set; }
        public string FilePath { get; set; }
        public long OrderStatusId { get; set; }
        public string OrderStatusName { get; set; }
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
        public string ParameterString { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string Status { get; set; }
        public decimal TotalQuantity { get; set; }
        public decimal ProductCount { get; set; }
        public string StatusColor { get; set; }
        public bool IsConverted { get; set; }
        public bool IsOrderAdd { get; set; }
        public List<OrderDetails> OrderDetails { get; set; }
        public Int16 EntrySystem { get; set; }
        public long DDMCurrencySetupId { get; set; }
        public long DDMTransactionTypeId { get; set; }
        public string TransactionTypeName { get; set; }
        public long ConsigneeAccountMasterId { get; set; }
        public string ConsigneeName { get; set; }
        public long ShippingAddressId { get; set; }
        public string ShippingAddress { get; set; }
        public long DDMFreightTermsId { get; set; }
        public string FreightTermsName { get; set; }
        public string ExpectedDispatchDate { get; set; }
        public int CreditDays { get; set; }
        public string TermsAndCondition { get; set; }
        public string ReferenceTableName { get; set; }
        public long ReferenceDetailsId { get; set; }
        public bool AllowAdd { get; set; }
        public bool AllowRights { get; set; }
        public bool AllowView { get; set; }
        public bool AllowPrint { get; set; }
        public string ShipToParty { get; set; }
    }
    public class Order : ResponseMessage
    {
        public long OrderId { get; set; }
        public string OrderDate { get; set; }
        public long AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public string ContactPersonName { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
        public long CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public long OrderMode { get; set; }
        public string OrderModeName { get; set; }
        public decimal OrderAmount { get; set; }
        public string Remarks { get; set; }
        public string FilePath { get; set; }
        public long OrderStatusId { get; set; }
        public string OrderStatusName { get; set; }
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
        public string ParameterString { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string Status { get; set; }
        public decimal TotalQuantity { get; set; }
        public decimal ProductCount { get; set; }
        public string StatusColor { get; set; }
        public bool IsConverted { get; set; }
        public bool IsOrderAdd { get; set; }
        public List<OrderDetails> OrderDetails { get; set; }
        public Int16 EntrySystem { get; set; }
        public long DDMCurrencySetupId { get; set; }
        public long DDMTransactionTypeId { get; set; }
        public string TransactionTypeName { get; set; }
        public long ConsigneeAccountMasterId { get; set; }
        public string ConsigneeName { get; set; }
        public long ShippingAddressId { get; set; }
        public string ShippingAddress { get; set; }
        public long DDMFreightTermsId { get; set; }
        public string FreightTermsName { get; set; }
        public string ExpectedDispatchDate { get; set; }
        public int CreditDays { get; set; }
        public string TermsAndCondition { get; set; }
        public string ReferenceTableName { get; set; }
        public long ReferenceDetailsId { get; set; }       
        public bool AllowAdd { get; set; }         
        public bool AllowRights { get; set; }
        public bool AllowView { get; set; }
        public bool AllowPrint { get; set; }        
        public string ShipToParty { get; set; }     
        public long PreviousDocumentId { get; set; }
        public string? UdfColumns { get; set; }
        public string? UdfValues { get; set; }
        public string? UdfUpdateValues { get; set; }
        public Dictionary<string, object?>? UdfData { get; set; }
        public long SourceFormId { get; set; } = 214;

    }    
    public class OrderListDetails : FixedPayload
    {
        public long OrderId { get; set; }
    }
    public class OrderListGet : FixedPayload
    {
        public long OrderId { get; set; }
        //public long AccountMasterId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public int OrderStatus { get; set; }
        public int IsFromApproval { get; set; }
        public long StatusId { get; set; }
    }

    public class OrderSummaryGet
    {
        public string ExpectedDispatchDate { get; set; }
        public string ShippingAddress { get; set; }
        public long ShippingAddressId { get; set; }
        public string Remarks { get; set; }
    }
    public class OrderDetails : ResponseMessage
    {
        public long OrderDetailsId { get; set; }
        public long OrderId { get; set; }
        public long ProductId { get; set; }
        public string ProductName { get; set; }
        public string Unit { get; set; }
        public decimal Quantity { get; set; }
        public decimal PendingQuantity { get; set; }
        public decimal Rate { get; set; }
        public decimal Amount { get; set; }
        public decimal MRP { get; set; }
        public decimal Discount { get; set; }
        public decimal AdditionalDiscount { get; set; }
        public long PriceListDetailsId { get; set; }
        public long SchemeDetailsId { get; set; }
        public string Remarks { get; set; }
        public decimal DiscountAmount { get; set; }
        public string AltUnit { get; set; }
        public decimal ConversionFactor { get; set; }
        public decimal AltUnitQuantity { get; set; }
        public Int16 QuantityRoundOffType { get; set; }
        public string QuantityRoundOffTypeName { get; set; }
        public decimal PerUnitWeight { get; set; }
        public long UserId { get; set; }
        public int VisitStatus { get; set; }
        public string ParameterString { get; set; }
        public string ReferenceTableName { get; set; }
        public long ReferenceDetailsId { get; set; }

        public decimal SalesPrice { get; set; }
        public string Scheme { get; set; }
        public string ImgFilePath { get; set; }
        public decimal AltUnitQty { get; set; }
        public decimal StockQuantity { get; set; }
        public Int16 ViewType { get; set; }
        public long CurentDocumentDetailsId { get; set; } = 0;
        public bool IsPriceEditable { get; set; } = false;
        public long VisitId { get; set; }

    }
    public class OrderListDelete : ResponseMessage
    {
        public long OrderId { get; set; }
        public string Remarks { get; set; }
        public long UserId { get; set; }
        public string ParameterString { get; set; }
    }
    public class OrderDetailsDelete : ResponseMessage
    {
        public long OrderDetailsId { get; set; }
        public long UserId { get; set; }
        public string ParameterString { get; set; }
    }
    public class OrderStatus
    {
        public long StatusId { get; set; }
        public string StatusName { get; set; }
    }
    public class OrderStatusTimeLine
    {
        public int SrNo { get; set; }
        public string StageName { get; set; }
        public string StageDateTime { get; set; }
        public string StageDetails { get; set; }
        public string StageExpectedDateTime { get; set; }
        public string StageStatus { get; set; }
    }
}
