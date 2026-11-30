using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.UserManagement;
using FieldForceWeb.Repository.ServiceContracts.UserManagement;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.UserManagement
{
    public class RP_UserProfile : IRP_UserProfile
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_UserProfile()
        {
            context = new SqlDbConnection();
        }
        public RP_UserProfile(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<User> GetSubOrdinateUserList(User user, string connectionString)
        {
            try
            {
                DataTable dtUser = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsers_GetSubOrdinatesUser";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", user.UserId);                
                context.FillDataTable(connectionString, dtUser, parameter);
                return dtUser.ConvertToList<User>();
            }
            catch (Exception)
            {
                throw;
            }
        }        
        #endregion
    }
}
