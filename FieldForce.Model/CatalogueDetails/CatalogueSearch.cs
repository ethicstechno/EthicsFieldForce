using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.CatalogueDetails
{
    public class CatalogueSearchDetail
    {
        public long CatalogueId { get; set; }
        public string CatalogueName { get; set; }
        public string CatalogueFileName { get; set; }
        public Int16 CatelogueType { get; set; }
        public string Description { get; set; }
        public Int16 Status { get; set; }
        public string EntryDatetime { get; set; }
    }
}
