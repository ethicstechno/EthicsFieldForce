using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.MenuMaster
{    
    public class MenuMaster
    {
        public decimal FormId { get; set; }
        public string MenuText { get; set; }
        public string MenuDescription { get; set; }
        public string NavigationUrl { get; set; }
        public int ParentId { get; set; }
        public string Controller { get; set; }
        public string Action { get; set; }
        public string Class { get; set; }
        public string ImageSrc { get; set; }
        public int DisplayRank { get; set; }
        public bool DeActivated { get; set; }
        public bool HasAccess { get; set; }
        public int MenuLevel { get; set; }
        public bool AllowRights { get; set; }
        public bool AllowAdd { get; set; }
        public bool AllowView { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public decimal UserRoleDetailsId { get; set; }
        public decimal UserRoleId { get; set; }
        public string MenuType { get; set; }
        public decimal row_num { get; set; }
        public bool AllowPrint { get; set; }
        public bool IsAppReport { get; set; }
    }

    public class MenuTreeViewModel
    {
        public decimal id { get; set; }
        public string text { get; set; }
        public string icon { get; set; }
        public int MenuLevel { get; set; }
        public MenuTreeViewStateModel state { get; set; }
        public List<MenuTreeViewModel> children { get; set; }
    }

    public class MenuTreeViewStateModel
    {
        public bool opened { get; set; }
        public bool disabled { get; set; }
        public bool selected { get; set; }
        public bool AllowRights { get; set; }
        public bool AllowAdd { get; set; }
        public bool AllowView { get; set; }
        public bool AllowEdit { get; set; }
        public bool AllowDelete { get; set; }
        public decimal UserRoleDetailsId { get; set; }
        public decimal UserRoleId { get; set; }
        public string MenuType { get; set; }
        public bool AllowPrint { get; set; }
    }
}
