using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Common
{
    public class DatePicker
    {
        public DatePicker()
        {
            FieldId = FieldName = FieldCaption = string.Empty;
            AllowFutureDate = false;
            AllowPastDate = true;
            SetBlank = IsRequired = false;
            DefaultDate = DateTime.Now;
        }
        public string FieldClass { get; set; }
        public string FieldId { get; set; }
        public string FieldName { get; set; }
        public string FieldCaption { get; set; }
        public DateTime? FieldValue { get; set; }
        public bool AllowFutureDate { get; set; }
        public bool AllowPastDate { get; set; }
        public bool SetBlank { get; set; }
        public bool IsRequired { get; set; }
        public DateTime DefaultDate { get; set; }
        public DateTime? MinDate { get; set; }
        public DateTime? MaxDate { get; set; }
        public string Disabled { get; set; }

    }
}
