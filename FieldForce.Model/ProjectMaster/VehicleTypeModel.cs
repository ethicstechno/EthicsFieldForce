using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class VehicleType
    {
        public decimal VehicleTypeID { get; set; }
        public string VehicleTypeName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
    }

    public class VehicleTypeInsertUpdate
    {
        public decimal VehicleTypeID { get; set; }
        public string VehicleTypeName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 6;
    }
}
