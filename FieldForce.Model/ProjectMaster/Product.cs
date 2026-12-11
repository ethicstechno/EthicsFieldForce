using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{
    public class ProductMaster
    {
        public decimal ProductId { get; set; }
        public string ProductName { get; set; }
        public decimal ProductGroupId { get; set; }
        public string ProductGroupName { get; set; }  
        public string Unit { get; set; }
        public string AltUnit { get; set; }
        public decimal ConversionFactor { get; set; }
        public decimal MRP { get; set; }
        public decimal SalesPrice1 { get; set; }
        public decimal SalesPrice2 { get; set; }
        public string ImgFilePath { get; set; }
		public string CatalogueFilePath { get; set; }
		public bool IsActive { get; set; }
		public long SourceFormId { get; set; } = 233;
    }
}
