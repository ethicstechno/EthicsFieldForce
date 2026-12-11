using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class Zone
    {
        public decimal ZoneID { get; set; }
        public string ZoneName { get; set; }
        public bool IsActive { get; set; }
        public string DataStatus { get; set; }
        public long SourceFormId { get; set; }
    }

    public class ZoneInsertUpdate
    {
        public decimal ZoneID { get; set; }
        public string ZoneName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 15;
    }
}
