using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class CityCategory
    {
        public decimal CityCategoryID { get; set; }
        public string CityCategoryName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
    }

    public class CityCategoryInsertUpdate
    {
        public decimal CityCategoryID { get; set; }
        public string CityCategoryName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 17;
    }
}
