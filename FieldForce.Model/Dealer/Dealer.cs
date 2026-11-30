using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Dealer
{
    public class DealerDetail
    {
        public long Id { get; set; }
        public string DealerName { get; set; }
        public string ShowroomType { get; set; }
        public string Address { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public string Country { get; set; }
        public string Pincode { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }
        public string Location { get; set; }
        public string EntryDateTime { get; set; }
        public string EditDateTime { get; set; }
    }

}
