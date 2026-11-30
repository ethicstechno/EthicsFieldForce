using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.MenuMaster;
using FieldForceWeb.Repository.ServiceContracts.MenuMaster;
using FieldForceWeb.Repository.Services.MenuMaster;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.MenuMaster
{
    public class BLLMenuMaster
    {
        IRP_MenuMaster rp_MenuMaster;
        private readonly string connectionString = Helpers.ConnectionString;

        public BLLMenuMaster()
        {
            rp_MenuMaster = new RP_MenuMaster();
            connectionString = Helpers.ConnectionString;
        }
        public BLLMenuMaster(SqlDbConnection context)
        {
            rp_MenuMaster = new RP_MenuMaster(context);
        }

        public StatusCode GetMenuByUserId(decimal userRoleId, Int16 isAppReportFlag)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                statusCode.Code = (int)HttpStatusCode.OK;
                var menuList = rp_MenuMaster.Get(userRoleId, connectionString ,isAppReportFlag);
                if (menuList?.Count > 0)
                {
                    statusCode.Data = menuList;
                    statusCode.Message = MessageResources.DataFound;
                }
                else
                {
                    statusCode.Message = MessageResources.DataNotFound;
                    statusCode.Data = new List<MenuTreeViewModel>();
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Data = new List<MenuTreeViewModel>();
                statusCode.Error.Code = ((int)HttpStatusCode.InternalServerError).ToString();
                statusCode.Error.Message = e.Message;

            }
            return statusCode;
        }        
        private List<MenuTreeViewModel> GetChildren(List<FieldForceWeb.Model.MenuMaster.MenuMaster> dbModel, decimal parentId, string menuType)
        {
            return dbModel.Where(l => l.ParentId == parentId && (l.MenuType == menuType || (l.Controller == "Report"))).OrderBy(l => l.MenuLevel)
                .Select(l => new MenuTreeViewModel
                {
                    MenuLevel = l.MenuLevel,
                    id = l.row_num,
                    text = l.MenuText,
                    icon = (string.IsNullOrWhiteSpace(l.Class) ? (dbModel.Any(a => a.ParentId == l.FormId) ? "fa fa-arrow-circle-o-right" : "fa fa-circle-o") : l.Class),
                    state = new MenuTreeViewStateModel
                    {
                        selected = (!dbModel.Any(a => a.ParentId == l.FormId) ? l.HasAccess : false),
                        opened = true,
                        AllowAdd = l.AllowAdd,
                        AllowDelete = l.AllowDelete,
                        AllowEdit = l.AllowEdit,
                        AllowRights = l.AllowRights,
                        AllowView = l.AllowView,
                        UserRoleDetailsId = l.UserRoleDetailsId,
                        UserRoleId = l.UserRoleId,
                        MenuType = l.MenuType,
                        AllowPrint = l.AllowPrint
                    },
                    children = GetChildren(dbModel, l.FormId, l.MenuType)
                }).ToList();
        }
    }
}
