using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.Transaction;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class AccountMasterList
    {
        public long AccountMasterId { get; set; }
        public long CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public string AccountName { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
        public string ContactPersonName { get; set; }
        public string ArchitectName { get; set; }
        public string PhoneNo { get; set; }
        public string Email { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public long UserId { get; set; }
        public string ParameterString { get; set; }
        public decimal DDMRegionId { get; set; }
        public decimal DDMIndustryTypeId { get; set; }
        public decimal DDMReferenceSourceId { get; set; }
        public string RegionName { get; set; }
        public string IndustryTypeName { get; set; }
        public string ReferenceSourceName { get; set; }
        public string FilePath1 { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }

        public string Address { get; set; }
        public long PinCode { get; set; }
        public string ContactPersonPhoneNo { get; set; }
        public string ContactPersonEmail { get; set; }
        public long ParentAccountMasterId { get; set; }
        public long HandledByUserId { get; set; }
        public string HandledByUserName { get; set; }
        public string Remakrs { get; set; }
        public bool IsActive { get; set; }
        public long ERPAccountMasterId { get; set;}
        public long ReportSetupId { get;set; }
        public string ReportName { get; set;}
        public string APIName { get; set; }
        public string StoreProcedureName { get; set; }
        public string ReportGroupBy { get; set; }
        public string Filter { get; set; }
        public bool AllowEdit { get; set; } = false;
        public bool AllowDelete { get; set; } = false;
    }

    public class AccountMasterPartyDealerList
    {
        public long AccountMasterId { get; set; }
        public string CategoryName { get; set; }
        public string AccountName { get; set; }
        public string CityName { get; set; }
        public string PhoneNo { get; set; }
        public string Email { get; set; }
        public string ContactPersonName { get; set; }
        public long CityId { get; set; }
        public bool AllowOrder { get; set; } = false;
        public bool AllowInquiry { get; set; } = false;
        public Int16 Rating { get; set; }
        public string LastVisitDatetime { get; set; }
        public string NextVisitDatetime { get; set; }

        //public float Latitude { get; set; }
        //public float Longitude { get; set; }
        //public string Location { get; set; }
        //public long UserId { get; set; }
        //public string ParameterString { get; set; }        
    }

    public class PartyDealerSearchListResponse
    {
        public long AccountMasterId { get; set; }
        public string AccountName { get; set; }
        public string ContactPersonName { get; set; }
    }

    public class AccountMasterListGet : FixedPayload
    {
        //public long AccountMasterId { get; set; }
        //public long PageNo { get; set; }
    }

    public class GetPartySearchListModel : FixedPayload
    {
        //public long AccountMasterId { get; set; }
        //public long PageNo { get; set; }
    }

    public class AccountMasterListDelete : ResponseMessage
    {
        public long AccountMasterId { get; set; }
        public long UserId { get; set; }
        public string ParameterString { get; set; }
    }

    public class AccountMasterGet : FixedPayload
    {
        //public long AccountMasterId { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
    }

    public class AccountMaster : ResponseMessage
    {
        public long AccountMasterId { get; set; }
        public long CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public string AccountName { get; set; }
        public string Address { get; set; }
        public long PinCode { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
        public string PhoneNo { get; set; }
        public string Email { get; set; }
        public string ContactPersonName { get; set; }
        public string ContactPersonPhoneNo { get; set; }
        public string ContactPersonEmail { get; set; }
        public long ParentAccountMasterId { get; set; }
        public string ParentAccountName { get; set; }
        public long HandledByUserId { get; set; }
        public string HandledByUserName { get; set; }
        public string Remakrs { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public string Location { get; set; }
        public bool IsActive { get; set; }
        public long UserId { get; set; }
        public long ReportSetupId { get; set; }
        public string ReportName { get; set; }
        public string APIName { get; set; }
        public string StoreProcedureName { get; set; }
        public string ReportGroupBy { get; set; }
        public string Filter { get; set; }
        public string ParameterString { get; set; }
        public decimal DDMRegionId { get; set; }
        public decimal DDMIndustryTypeId { get; set; }
        public decimal DDMReferenceSourceId { get; set; }
        public string RegionName { get; set; }
        public string IndustryTypeName { get; set; }
        public string ReferenceSourceName { get; set; }
        public string FilePath1 { get; set; }
        public string FilePath2 { get; set; }
        public string FilePath3 { get; set; }
        public string FilePath4 { get; set; }
        public long SourceFormId { get; set; } = 204;
    }

    public class CityStateCountry : FixedPayload
    {
        public long CityId { get; set; }
        public string CityName { get; set; }
        public long StateId { get; set; }
        public string StateName { get; set; }
        public long CountryId { get; set; }
        public string CountryName { get; set; }
    }

    public class CityStateCountryGet : FixedPayload
    {
        public long CityId { get; set; }
    }

    public class DropDownValue : FixedPayload
    {
        public long DropDownValueId { get; set; }
        public string DropDownValueName { get; set; }
        public string DropDownFieldName { get; set; }
    }

    public class DropDownValueGet : FixedPayload
    {
        public long DropDownValueId { get; set; }
        public string DropDownFieldName { get; set; }
    }

    public class Product : ResponseMessage
    {
        public long ProductId { get; set; }
        public string ProductName { get; set; }
        public long ProductGroupId { get; set; }
        public string ProductGroupName { get; set; }
        public string Unit { get; set; }
        public string AltUnit { get; set; }
        public float ConversionFactor { get; set; }
        public float MRP { get; set; }
        public float SalesPrice { get; set; }
        public float SalesPrice1 { get; set; }
        public float SalesPrice2 { get; set; }
        public string ParameterString { get; set; }
        public long UserId { get; set; }
        public decimal StandardDiscount { get; set; }
        public decimal AdditionalDiscount { get; set; }
        public bool IsPriceEditable { get; set; } = false;
        public string Scheme { get; set; }
        public decimal Stock { get; set; }
        public string ImgFilePath { get; set; }
        public decimal Amount { get; set; }
        public decimal Quantity { get; set; }
        public decimal AltUnitQuantity { get; set; }
        public Int16 QuantityRoundOffType { get; set; }
        public string QuantityRoundOffTypeName { get; set; }
        public decimal PerUnitWeight { get; set; }
        public decimal PriceListDetailsId { get; set; }
        public decimal SchemeDetailsId { get; set; }
        public decimal StockQuantity { get; set; }
        public Int16 ViewType { get; set; }
        public long CurentDocumentDetailsId { get; set; } = 0;
        public string ReferenceTableName { get; set; }
        public long ReferenceDetailsId { get; set; }
    }

    public class ProductDetail : ResponseMessage
    {
        public long ProductId { get; set; }
        public string ProductName { get; set; }
        public string ProductCode { get; set; }
        public long ProductGroupId { get; set; }
        public string ProductGroupName { get; set; }
        public string FilterParameter1 { get; set; }
        public string FilterParameter2 { get; set; }
        public string FilterParameter3 { get; set; }
        public string FilterParameter4 { get; set; }
        public string FilterParameter5 { get; set; }
        public string Unit { get; set; }
        public string AltUnit { get; set; }
        public float ConversionFactor { get; set; }
        public float MRP { get; set; }
        public float SalesPrice { get; set; }
        public float SalesPrice1 { get; set; }
        public float SalesPrice2 { get; set; }
        public string ParameterString { get; set; }
        public long UserId { get; set; }
        public decimal StandardDiscount { get; set; }
        public decimal AdditionalDiscount { get; set; }
        public bool IsPriceEditable { get; set; } = false;
        public bool IsPriceVisible { get; set; } = false;
        public string Scheme { get; set; }
        public decimal Stock { get; set; }
        public string ImgFilePath { get; set; }
        public decimal Amount { get; set; }
        public decimal Quantity { get; set; }
        public decimal AltUnitQuantity { get; set; }
        public Int16 QuantityRoundOffType { get; set; }
        public string QuantityRoundOffTypeName { get; set; }
        public decimal PerUnitWeight { get; set; }
        public decimal PriceListDetailsId { get; set; }
        public decimal SchemeDetailsId { get; set; }
        public decimal StockQuantity { get; set; }
        public Int16 ViewType { get; set; }
        public long CurentDocumentDetailsId { get; set; } = 0;
        public string ReferenceTableName { get; set; }
        public long ReferenceDetailsId { get; set; }
        public string EntryDateTime { get; set; }
        public string EditDateTime { get; set; }
    }

    public class ProductGroupList
    {
        public long ProductGroupId { get; set; }
    }

    public class ProductList
    {
        public long ProductId { get; set; }
        public string ParameterString { get; set; } // ParameterString  "FomrId=204 AND Latitude=25.22 AND Longitude=30.25"
        public long PageNo { get; set; }
        public long UserId { get; set; }
        public List<DealerOrderDetails> DealerOrderDetails { get; set; }
        public Int64 Icount { get; set; } = 0;
    }

    public class ProductListData
    {
        public long ProductId { get; set; }
        public string ParameterString { get; set; } // ParameterString  "FomrId=204 AND Latitude=25.22 AND Longitude=30.25"
        public long PageNo { get; set; }
        public long UserId { get; set; }
        public string EntryDateTime { get; set; }
        public string EditDateTime { get; set; }
        public List<DealerOrderDetails> DealerOrderDetails { get; set; }
        public Int64 Icount { get; set; } = 0;
    }

    public class FixedPayload
    {
        public long AccountMasterId { get; set; }
        public long PageNo { get; set; }
        public long UserId { get; set; }
        public string ParameterString { get; set; } // ParameterString  "FomrId=204 AND Latitude=25.22 AND Longitude=30.25"
        public long MultiplyFigure { get; set; }
        public long MobileView { get; set; }
        public long SourceFormId { get; set; } = 0;
    }
    public class FixedFormId
    {
        public long FormId { get; set; }
    }

    public class FormIDWise
    {
        public string formId { get; set; }
        public string menuText { get; set; }

    }

    public class FixedPayloadUserId
    {
        public long UserId { get; set; }
    }
    public class ShippingAddressGet
    {
        public long ShippingAddressId { get; set; }
        public string ShippingAddress { get; set; }
        public string CityName { get; set; }
        public string StateName { get; set; }
        public string GstNo { get; set; }
    }
    public class ShippingAddress : FixedPayload
    {
        //public long AccountMasterId { get; set; }
        //public long PageNo { get; set; }
    }

    public class NoOfCountRecordModel
    {
        public long NoOfRecordCount { get; set; }
    }
    public class HeaderSearch
    {
        public string PageName { get; set; }
        public string TableID { get; set; }
    }
}
