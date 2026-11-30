using FieldForceWeb.Helper;
using FieldForceWeb.Model.Login;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.Report;
using FieldForceWeb.Model.Users;
using FieldForceWeb.Repository.ServiceContracts.Login;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Login
{
    public class RP_Login : IRP_Login
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Login()
        {
            context = new SqlDbConnection();
        }

        public RP_Login(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method	

        public DataTable UserLogin(string userName, string password, string connectionString)
        {
            try
            {
                DataTable dtUser = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsers_VerifyByEmail";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pEmailID", userName);
                parameter.AddParam("@pPassword", password);
                context.FillDataTable(connectionString, dtUser, parameter);
                return dtUser;
            }
            catch (Exception e)
            {
				ExceptionLog.WriteErrorLog(e);
				throw;
            }
        }

		public List<Users> UserVerify(string userName, string connectionString)
		{
			try
			{
                List<Users> objList = new List<Users>();
				DataTable dtUser = new DataTable();
				Parameter parameter = new Parameter();
				parameter.CommandText = "spUsers_VerifyUser";
				parameter.CommandType = CommandType.StoredProcedure;
				parameter.AddParam("@pEmailId", userName);				
				context.FillDataTable(connectionString, dtUser, parameter);                ;
				return dtUser.ConvertToList<Users>();				
			}
			catch (Exception e)
			{
				ExceptionLog.WriteErrorLog(e);
				throw;
			}
		}
		public decimal ChangePassword(LoginResponseModel userMaster, string connectionString)
		{
			decimal userID = 0;
			try
			{
				Parameter parameter = new Parameter();
				parameter.CommandText = "spUserUpdatePassword";
				parameter.CommandType = CommandType.StoredProcedure;
				parameter.AddParam("@userMasterId", userMaster.UserID);
				parameter.AddParam("@password", userMaster.Password);
				ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
				if (arrayList != null && arrayList.Count > 0)
				{
					userID = 1;
				}
			}
			catch (Exception e)
			{
				ExceptionLog.WriteErrorLog(e);
				throw;
			}
			return userID;
		}
		#endregion

	}
}
