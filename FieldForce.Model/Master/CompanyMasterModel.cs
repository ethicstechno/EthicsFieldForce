using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Master
{
    public class CompanyMaster
    {
        public decimal CompanyMasterId { get; set; }
        public string CompanyCode { get; set; }
        public string CompanyName { get; set; }
        public string CompanyShortName { get; set; }
        public string Address { get; set; }
        public decimal CityMasterId { get; set; }
        public string PinCode { get; set; }
        public string PhoneNo1 { get; set; }
        public string PhoneNo2 { get; set; }
        public string Email { get; set; }
        public string PANNo { get; set; }
        public string GSTNo { get; set; }
        public string BankName { get; set; }
        public string BankAccountNo { get; set; }
        public string BankIFSCCode { get; set; }
        public string BankBranchName { get; set; }
        public string LogoPath { get; set; }
        public string CINNo { get; set; }
        public string IECNo { get; set; }
        public bool IsActive { get; set; }
        public int CommandId { get; set; }
        public decimal CreateBy { get; set; }       
    }

    public class CompanyMasterList
    {
        public decimal CompanyMasterId { get; set; }        
        public string CompanyName { get; set; }
        public bool IsActive { get; set; }
    }

    public class CompanyMasterGet : FixedPayload
    {
        public decimal CompanyMasterId { get; set; }        
    }

    public class ResponseMessage
    {
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
    }
}
