using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class State
    {
        public decimal StateID { get; set; }
        public string StateName { get; set; }
        public decimal CountryID { get; set; }
        public string CountryName { get; set; }
        public string StateCode { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
    }

    public class StateInsertUpdate
    {
        public decimal StateID { get; set; }
        public string StateName { get; set; }
        public decimal CountryID { get; set; }     
        public string StateCode { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 14;
    }
}
