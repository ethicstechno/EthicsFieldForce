using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.Master;

namespace FieldForceWeb.Model.Common
{
    public class CompanyBranchDivisionHeader
    {
        public string DocumentDate { get; set; }
        public List<DivisionMasterList> lstDivisionMaster = new List<DivisionMasterList>();
        public List<CompanyMasterList> lstCompanyMaster = new List<CompanyMasterList>();
        public List<BranchMasterList> lstBranchMaster = new List<BranchMasterList>();
        public List<CategoryMaster> lstCategoryMaster = new List<CategoryMaster>();
        public decimal CompanyMasterId { get; set; } = 0;
        public decimal BranchMasterId { get; set; } = 0;
        public decimal DivisionMasterId { get; set; } = 0;
        public long CategoryMasterId { get; set; } = 0;
        public short IsConverted { get; set; } = 0;
    }
}
