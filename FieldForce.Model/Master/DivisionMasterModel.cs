using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Master
{  
    public class DivisionMaster
    {
        public decimal DivisionMasterId { get; set; }
        public string DivisionName { get; set; }       
        public bool IsActive { get; set; }
        public int CommandId { get; set; }
        public decimal CreateBy { get; set; }
    }

    public class DivisionMasterList
    {
        public decimal DivisionMasterId { get; set; }
        public string DivisionName { get; set; }
        public bool IsActive { get; set; }
    }

    public class DivisionMasterGet : FixedPayload
    {
        public decimal DivisionMasterId { get; set; }        
        public decimal BranchMasterId { get; set; }
        public decimal CompanyMasterId { get; set; }

    }
}
