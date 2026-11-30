using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Master
{
    public class CategoryMaster
    {
        public long CategoryMasterId { get; set; }
        public string CategoryName { get; set; }
        public bool IsActive { get; set; }
        public string DataStatus { get; set; }
    }

    public class CategoryMasterGet : FixedPayload
    {
        public long CategoryMasterId { get; set; }
        public decimal DivisionMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal CompanyMasterId { get; set; }
    }
}
