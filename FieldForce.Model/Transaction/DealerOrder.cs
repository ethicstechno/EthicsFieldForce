
using FieldForceWeb.Model.ASPAPIController;

namespace FieldForceWeb.Model.Transaction
{
    public class DealerOrder
    {
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public decimal CategoryMasterId { get; set; }
        public decimal AccountMasterId { get; set; }
        public long OrderId { get; set; }
        public List<DealerOrderDetails> DealerOrderDetails { get; set; }
        public string ExpectedDispatchDate { get; set; }
        public string ShippingAddress { get; set; }
        public long ShippingAddressId { get; set; }
        public string Remarks { get; set; }
        public List<Product> ProductList { get; set; } = new List<Product>();
        public Int64 Icount { get; set; } = 0;
        public bool filterflag { get; set; } = false;
    }

    public class DealerOrderDetails
    {
        public long ProductId { get; set; }
        public string ProductName { get; set; }
        public decimal ConversionFactor { get; set; }
        public string Unit { get; set; }
        public string AltUnit { get; set; }
        public decimal SalesPrice { get; set; }
        public decimal MRP { get; set; }
        public decimal Quantity { get; set; }
        public string ImgFilePath { get; set; }
        public decimal Amount { get; set; }
        public long OrderDetailsId { get; set; }
        public long OrderId { get; set; }
        public decimal Discount { get; set; }
        public decimal AdditionalDiscount { get; set; }
        public long PriceListDetailsId { get; set; }
        public long SchemeDetailsId { get; set; }
        public decimal PerUnitWeight { get; set; }
        public Int16 QuantityRoundOffType { get; set; }
        public decimal AltUnitQuantity { get; set; }
        public decimal DiscountAmount { get; set; }
        public string Scheme { get; set; }
        public string AltUnitQty { get; set; }
        public long CurentDocumentDetailsId { get; set; } = 0;
        public bool IsPriceEditable { get; set; } = false;
        public string ReferenceTableName { get; set; }
        public decimal ReferenceDetailsId { get; set; }

    }
}