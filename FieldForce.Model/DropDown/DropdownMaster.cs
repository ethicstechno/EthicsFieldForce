using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.DropDown
{
    public class DropdownMaster
    {
        public decimal DropdownMasterId { get; set; }
        public string DropdownName { get; set; }
    }

    public class DropdownMasterDetails
    {
        public decimal DropdownMasterId { get; set; }
        public string DropdownName { get; set; }
        public decimal DropdownMasterDetailsId { get; set; }
        public string DropdownKeyId { get; set; }
        public string DropdownValue { get; set; }
        public decimal ParentDropdownMasterDetailsId { get; set; }
        public bool IsActive { get; set; }
    }

    public class ProductSearchList
    {
        public ProductSearchListGet List1 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List2 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List3 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List4 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List5 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List6 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List7 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List8 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List9 { get; set; } = new ProductSearchListGet();
        public ProductSearchListGet List10 { get; set; } = new ProductSearchListGet();        
    }

    public class ProductSearchListGet
    {       
        public string headerName { get; set; }
        public List<ItemList> items { get; set; }
    }

    public class ItemList
    {
        public string DropdownKeyId { get; set; }
        public string DropdownValue { get; set; }
    }

    public class InquiryModel
    {
        public string productId { get; set; }
        public string FirstName { get; set; }
        public string Number { get; set; }
        public string Type { get; set; }
        public string Note { get; set; }
        public List<InquiryProduct> Products { get; set; }
    }

    public class InquiryProduct
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public string Unit { get; set; }
        public decimal Qty { get; set; }
        public decimal Price { get; set; }
        public decimal Amount { get; set; }
    }

}
