using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Common
{
    public class DropDownKeyValue
    {
        public string Value { get; set; }
        public string DisplayName { get; set; }
        public string DisplayName1 { get; set; }
        public string DisplayName2 { get; set; }


        public void GetViewFormate(string value, string DisplayName, string DisplayName1)
        {
            Value = value;
            this.DisplayName = string.Format("{0}-{1}", DisplayName, DisplayName2);
        }

        public void GetView(string value, string DisplayName, string DisplayName1)
        {
            Value = value;
            this.DisplayName = DisplayName;
            this.DisplayName1 = DisplayName1;
        }

        public void GetView(string value, string DisplayName, string DisplayName1, string DisplayName2)
        {
            Value = value;
            this.DisplayName = DisplayName;
            this.DisplayName1 = DisplayName1;
            this.DisplayName2 = DisplayName2;
        }

    }

    public class ItemProcessMaster
    {
        public decimal ItemMasterId { get; set; }
        public decimal ProcessMasterId { get; set; }
        public string Name { get; set; }
        public string ItemCode { get; set; }
    }
}
