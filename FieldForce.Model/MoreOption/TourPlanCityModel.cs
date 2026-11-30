using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.MoreOption
{
    public class TourPlanCity : FixedPayload
    {
        public decimal CityID { get; set; }
        public string CityName { get; set; }
        public decimal StateID { get; set; }
        public string StateName { get; set; }
        public bool IsActive { get; set; }
        //public long PageNo { get; set; }
    }

    public class CityNamePageNoWise
    {
        public string ParameterString { get; set; }
        public long PageNo { get; set; }
    }
}