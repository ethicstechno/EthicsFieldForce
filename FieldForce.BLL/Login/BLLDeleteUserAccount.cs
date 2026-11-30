using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.Login;
using FieldForceWeb.Repository.Services.Login;
using System;
using System.Net;

namespace FieldForceWeb.BLL.Login
{
    public class BLLDeleteUserAccount
    {
        private IRP_DeleteUserAccount rp_DeleteUserAccount = new RP_DeleteUserAccount();

		public StatusCode DeleteUserAccount(string userName, string password)
		{
			StatusCode statusCode = new StatusCode();
			try
			{
				string connectionString = Helpers.ConnectionString;

				string formattedUserName = userName.Replace(" ", "+");
				
				bool isSuccess = rp_DeleteUserAccount.DeleteUserAccount(formattedUserName, password, connectionString);
				
				if (isSuccess)
				{
					statusCode.Code = (int)HttpStatusCode.OK;
					statusCode.Message = "Your user account has been successfully deleted.";
					statusCode.Status_cd = "1";
				}
				else
				{
					statusCode.Code = (int)HttpStatusCode.NotFound;
					statusCode.Message = "Invalid User or Password, or account not found.";
					statusCode.Status_cd = "0";
				}
			}
			catch (Exception ex)
			{
				ExceptionLog.WriteErrorLog(ex);
				statusCode.Code = (int)HttpStatusCode.InternalServerError;
				statusCode.Message = ex.Message.ToString();
				statusCode.Status_cd = "0";
			}
			return statusCode;
		}
    }
}
