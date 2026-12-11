using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class ControlMode
    {
        public decimal ControlModeID { get; set; }
        public string ControlModeName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
    }

    public class ControlModeInsertUpdate
    {
        public decimal ControlModeID { get; set; }
        public string ControlModeName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 9;
    }
}
