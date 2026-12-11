using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ProjectMaster
{
    public class ProductGroupMaster
    {
        public decimal ProductGroupId { get; set; }
        public decimal ParentProductGroupId { get; set; }
        public string ProductGroupName { get; set; }
        public string ParentProductGroupName { get; set; }
        public bool IsActive { get; set; }
        public long SourceFormId { get; set; } = 234;

    }
}
