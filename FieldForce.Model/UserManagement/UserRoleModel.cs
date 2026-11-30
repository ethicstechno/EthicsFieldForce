using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.UserManagement
{    
    public class UserRole
    {
        public decimal RoleId { get; set; }
        public string RoleName { get; set; }
        public bool IsActive { get; set; }
        public string DataStatus { get; set; }
        public bool IsDeleted { get; set;}
        public int CommandId { get; set; }
        public decimal CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public decimal UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public decimal DeleteBy { get; set; }
        public string DeleteDateTime { get; set; }
        public List<UserRoleDetails> UserRoleDetails { get; set; } = null;
    }

    public class UserRoleInsertUpdate
    {
        public decimal RoleId { get; set; }
        public string RoleName { get; set; }
        public bool IsActive { get; set; }
        public List<UserRoleDetails> UserRoleDetails { get; set; } = null;
    }

    public class UserRoleDetails
    {
        public decimal UserRoleDetailsId { get; set; }
        public decimal UserRoleId { get; set; }
        public string MenuText { get; set; }
        public int ParentId { get; set; }
        public decimal FormId { get; set; }
        public bool AllowRights { get; set; }
        public bool AllowAdd { get; set; }
        public bool AllowView { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public string MenuType { get; set; }
        public int row_num { get; set; }
        public string Controller { get; set; }
        public bool AllowPrint { get; set; }
        public bool IsAppReport { get; set; }
    }
}
