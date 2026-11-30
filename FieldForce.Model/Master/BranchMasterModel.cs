using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Master
{
    public class BranchMaster
    {
        public decimal BranchMasterId { get; set; }
        public string BranchName { get; set; }
        public bool IsActive { get; set; }
        public int CommandId { get; set; }
        public decimal CreateBy { get; set; }
    }

    public class BranchMasterList
    {
        public decimal BranchMasterId { get; set; }
        public string BranchName { get; set; }
        public bool IsActive { get; set; }
    }

    public class BranchMasterGet : FixedPayload
    {
        public decimal BranchMasterId { get; set; }
        public decimal CompanyMasterId { get; set; }
    }
}
