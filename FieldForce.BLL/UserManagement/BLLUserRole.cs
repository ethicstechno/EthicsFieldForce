using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository.ServiceContracts.ProjectMaster;
using FieldForceWeb.Repository.Services.ProjectMaster;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using FieldForceWeb.Repository.Services.UserManagement;
using FieldForceWeb.Model.UserManagement;
using FieldForceWeb.Model.MenuMaster;
using FieldForceWeb.Repository.ServiceContracts.MenuMaster;
using FieldForceWeb.Repository.Services.MenuMaster;
using System.Data;

namespace FieldForceWeb.BLL.UserManagement
{
    public class BLLUserRole
    {
        #region Private Member
        IRP_UserRole oRP_UserRole;
        IRP_MenuMaster oRP_MenuMaster;
        #endregion

        #region Constructor
        public BLLUserRole()
        {
            oRP_UserRole = new RP_UserRole();
            oRP_MenuMaster = new RP_MenuMaster();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString, bool isNewEntry = false, Int16 isAppReportFlag = 0)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var newMenu = new List<UserRoleDetails>();

                var menuMaster = oRP_MenuMaster.GetByUserRight(uniqueId, connectionString, isAppReportFlag);
                if (menuMaster.Count > 0)
                {
                    foreach (var item in menuMaster.Where(x => x.ParentId == 1).ToList())
                    {
                        newMenu.Add(item);
                        newMenu.AddRange(GetChildrenRecord(menuMaster, item.FormId, item.MenuType));
                    }
                }

                UserRole UserRoles = new UserRole();
                if (isNewEntry == false)
                {
                    UserRoles = oRP_UserRole.GetById(uniqueId, connectionString);
                }                
                if (UserRoles != null && (UserRoles.RoleId > 0 || isNewEntry))
                {
                    UserRoles.UserRoleDetails = newMenu.Where(o => o.ParentId > 0).ToList();
                    UserRoles.UserRoleDataAccess = oRP_UserRole.GetDataAccess(uniqueId, 101, connectionString);
                    statusCode.Data = UserRoles;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "UserRole not found.";
                    statusCode.Message = "UserRole not found.";
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Message = ex.Message;
            }
            return statusCode;
        }
        public StatusCode Search(string parameterString, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                //if (!string.IsNullOrEmpty(parameterString))
                //{
                //    parameterString = string.Format("CM.RoleName  like '%{0}%'", parameterString);
                //}
                var dtUserRole = oRP_UserRole.Search(parameterString, connectionString);
                if (dtUserRole != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtUserRole;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "UserRole details not found.";
                    statusCode.Message = "UserRole details not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public StatusCode UserRoleInsertUpdate(UserRoleInsertUpdate userRole, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            RP_UserRole oRP_UserRoleSearch = new RP_UserRole();
            try
            {
                oRP_UserRole = new RP_UserRole(context);
                var dtUserRole = oRP_UserRole.Search("", connectionString);
               
                int count = 0;
                if (dtUserRole != null)
                {
                    count = dtUserRole.Where(x => x.RoleName.ToUpper().Trim() == userRole.RoleName.ToUpper().Trim()
                                                     && x.RoleId != userRole.RoleId).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The User Role is already exist.";
                        statusCode.Message = "The User Role is already exist.";
                        return statusCode;
                    }
                }
                try
                {
                    context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                    userRole.RoleId = oRP_UserRole.UserRoleInsertUpdate(userRole, entryUserMasterId, entryVersion, connectionString);
                    var dtUserRoleSearch = oRP_UserRoleSearch.Search("", connectionString);

                    if (dtUserRoleSearch.Where(x => x.RoleName.ToUpper().Trim() == userRole.RoleName.ToUpper().Trim()).Any())
                    {
                        var mList= dtUserRoleSearch.Where(x => x.RoleName.ToUpper().Trim() == userRole.RoleName.ToUpper().Trim()).FirstOrDefault();
                        if (mList != null)
                        {
                            userRole.RoleId = mList.RoleId;
                        }
                        else
                        {
                            context.RollbackTransaction();
                            statusCode.Code = (int)HttpStatusCode.InternalServerError;
                            statusCode.Error = new Error();
                            statusCode.Error.GetExceptionError("User Role not found");
                            statusCode.Message = "User Role not found";                            
                            return statusCode;
                        }
                    }
                    else
                    {
                        context.RollbackTransaction();
                        statusCode.Code = (int)HttpStatusCode.InternalServerError;
                        statusCode.Error = new Error();
                        statusCode.Error.GetExceptionError("User Role not found");
                        statusCode.Message = "User Role not found";
                        return statusCode;
                    }

                    if (userRole.UserRoleDetails != null && userRole.UserRoleDetails.Count > 0)
                    {
                        oRP_UserRole.DeleteAllUserRoleDetails(userRole.RoleId, connectionString);
                        Func<UserRoleDetails, bool> hasAnyPerm = o =>
                            o.AllowView || o.AllowDelete || o.AllowRights || o.AllowAdd || o.AllowEdit || o.AllowPrint ||
                            o.CanAmend || o.CanViewAllData || o.CanViewOwnData || o.CanViewTeamData ||
                            o.CanClone || o.CanShare || o.CanImport || o.CanExport ||
                            o.CanCustomizeColumns || o.CanCustomizeLayout || o.CanUploadAttachment ||
                            o.CanDeleteAttachment || o.CanCreateActivity || o.CanCreateTask;

                        foreach (var item in userRole.UserRoleDetails.Where(hasAnyPerm).ToList())
                        {
                            if (item.ParentId == 0 || item.ParentId == 1)
                            {
                                var childAllow = userRole.UserRoleDetails.Where(o => hasAnyPerm(o) && o.ParentId == item.FormId).Any();
                                if (!childAllow)
                                    continue;
                            }
                            item.UserRoleId = userRole.RoleId;
                            item.UserRoleDetailsId = oRP_UserRole.InsertUpdate(item, connectionString);
                        }
                    }

                    if (userRole.UserRoleDataAccess != null)
                    {
                        var grouped = userRole.UserRoleDataAccess
                            .GroupBy(x => x.ReferenceTableId > 0 ? x.ReferenceTableId : 101);
                        foreach (var grp in grouped)
                        {
                            var ids = string.Join(",", grp.Where(x => x.HasAccess).Select(x => x.ReferenceRecordId));
                            oRP_UserRole.SaveDataAccess(userRole.RoleId, grp.Key, ids, entryUserMasterId, connectionString);
                        }
                    }

                    context.CommitTransaction();
                }
                catch (Exception ex)
                {
                    context.RollbackTransaction();
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    statusCode.Message = ex.Message;
                    ExceptionLog.WriteErrorLog(ex);
                    return statusCode;
                }
                statusCode.Data = userRole.RoleId;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "User Role save successfully";
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public StatusCode Delete(decimal uniqueId, decimal entryUserMasterId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            SqlDbConnection context = new SqlDbConnection();
            try
            {
                short returnValue = oRP_UserRole.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "User Role deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This User Role does not exist so you can not delete this record.";
                    statusCode.Message = "This User Role does not exist so you can not delete this record.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public StatusCode Get(decimal userRoleId, string connectionString, Int16 isAppReportFlag)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                statusCode.Code = (int)HttpStatusCode.OK;
                var menuList = oRP_MenuMaster.Get(userRoleId, connectionString, isAppReportFlag);
                if (menuList?.Count > 0)
                {
                    List<MenuTreeViewModel> userMenuAccessModel;
                    userMenuAccessModel = menuList.Where(l => l.ParentId == 0).OrderBy(l => l.MenuLevel)
                  .Select(l => new MenuTreeViewModel
                  {
                      id = l.row_num,
                      text = "Home",
                      icon = "fa fa-home",
                      MenuLevel = l.MenuLevel,
                      state = new MenuTreeViewStateModel
                      {
                          selected = (!menuList.Any(a => a.ParentId == l.FormId && a.MenuType == l.MenuType) ? l.HasAccess : false),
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
                      children = GetChildren(menuList, l.FormId, l.MenuType)
                  }).ToList();
                    statusCode.Data = userMenuAccessModel;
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
                    icon = (string.IsNullOrWhiteSpace(l.Class) ? (dbModel.Any(a => a.ParentId == l.FormId) ? "fa-regular fa-circle-right" : "fa-regular fa-circle") : l.Class),
                    state = new MenuTreeViewStateModel
                    {
                        selected = (!dbModel.Any(a => a.ParentId == l.FormId && a.MenuType == l.MenuType) ? l.HasAccess : false),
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
        private List<UserRoleDetails> GetChildrenRecord(List<UserRoleDetails> dbModel, decimal parentId, string menuType)
        {
            return dbModel.Where(x => x.ParentId == parentId && (x.MenuType == menuType || (x.Controller == "Report"))).ToList();
        }
        #endregion
    }
}
