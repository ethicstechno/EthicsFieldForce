using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class Designation
    {
        public decimal DesignationID { get; set; }
        public string DesignationName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
    }

    public class DesignationInsertUpdate
    {
        public decimal DesignationID { get; set; }
        public string DesignationName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 8;
    }
}
