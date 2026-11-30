using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Settings
{
    public class AppSettings
    {
            public decimal SettingId { get; set; }
            public string Name { get; set; }
            public string Address { get; set; }
            public string ContactEmail { get; set; }
            public string ContactNo { get; set; }
            public string GSTNo { get; set; }
            public string ColorLogo { get; set; }
            public string WhiteLogo { get; set; }
            public string FeviconIcon { get; set; }
            public byte LocationUpdateInterval { get; set; }
            public byte TripLocationUpdateInterval { get; set; }
            public byte ExpenseBackDateDifference { get; set; }
            public bool IsActive { get; set; }
            public long UserId { get; set; }
            public decimal CreatedBy { get; set; }
            public decimal UpdatedBy { get; set; }
            public string AboutUs { get; set; }
            public string TermsAndConditions { get; set; }
            public string PrivacyPolicy { get; set; }
            public bool AutoPunchOutFlag { get; set; }
            public string AutoPunchOutTime { get; set; }
    }
}
