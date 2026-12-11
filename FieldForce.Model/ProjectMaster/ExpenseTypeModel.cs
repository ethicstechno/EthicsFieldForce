using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class ExpenseType
    {
        public decimal ExpenseTypeID { get; set; }
        public decimal ControlModeID { get; set; }
        public string ControlModeName { get; set; }
        public decimal VehicleTypeID { get; set; }
        public string VehicleTypeName { get; set; }
        public string ExpenseTypeName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
    }

    public class ExpenseTypeInsertUpdate
    {
        public decimal ExpenseTypeID { get; set; }
        public decimal ControlModeID { get; set; }
        public decimal VehicleTypeID { get; set; }
        public string ExpenseTypeName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 10;
    }
}
