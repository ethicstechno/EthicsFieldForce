using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.MenuMaster;
using FieldForceWeb.Model.UserManagement;
using FieldForceWeb.Repository.ServiceContracts.MenuMaster;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using FieldForceWeb.Repository.Services.MenuMaster;
using FieldForceWeb.Repository.Services.UserManagement;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.ASPAPIController;

namespace FieldForceWeb.BLL.UserManagement
{
    public class BLLUserProfile
    {
        #region Private Member
        IRP_UserProfile oRP_UserProfile;
        IRP_MenuMaster oRP_MenuMaster;
        #endregion

        #region Constructor
        public BLLUserProfile()
        {
            oRP_UserProfile = new RP_UserProfile();
            oRP_MenuMaster = new RP_MenuMaster();
        }
        #endregion

        #region Public Methods
        public StatusCode GetSubOrdinateUserList(User user)
        {
            StatusCode statusCode = new StatusCode();
            try
            {

                List<User> UserRoles = new List<User>();
                
                UserRoles = oRP_UserProfile.GetSubOrdinateUserList(user, Helpers.ConnectionString);
               
                if (UserRoles != null)
                {                    
                    statusCode.Data = UserRoles;
                    statusCode.Message = MessageResources.Success;                    
                }
                else
                {                    
                    statusCode.Error = new Error();
                    statusCode.Data = new List<User>();
                    statusCode.Error.Code = "USP404";
                    statusCode.Error.Message = "SubOrdinate User not found.";
                    statusCode.Message = "SubOrdinate User not found.";
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Data = new List<User>();
                statusCode.Message = ex.Message;
            }
            return statusCode;
        }       
        #endregion
    }
}
