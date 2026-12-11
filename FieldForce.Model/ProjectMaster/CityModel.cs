using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{    
    public class City
    {
        public decimal CityID { get; set; }
        public string CityName { get; set; }
        public decimal StateID { get; set; }
        public string StateName { get; set; }
        public decimal StateZoneID { get; set; }
        public string ZoneName { get; set; }
        public decimal CityCategoryID { get; set; }
        public string CityCategoryName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; }
        public string DataStatus { get; set; }
    }

    public class CityInsertUpdate
    {
        public decimal CityID { get; set; }
        public string CityName { get; set; }
        public decimal StateID { get; set; }
        public decimal ZoneID { get; set; }
        public decimal CityCategoryID { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 16;
    }
}
