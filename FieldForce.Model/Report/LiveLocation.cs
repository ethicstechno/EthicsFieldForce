using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Report
{
    public class LiveLocationList : FixedPayload
    {
        public long SerialNo { get; set; }
        public decimal TripLocationId { get; set; }
        public decimal TripId { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
        public decimal CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public string Location { get; set; }
        public string UserName { get; set; }
        public string PersonalMobileNo { get; set; }
        public string LocationTime { get; set; }
        public string TripDate { get; set; }
        public string Locationtype { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public int LocationTypeId { get; set; }

    }
}