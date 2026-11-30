using FieldForceWeb.Helper;
using FieldForceWeb.Repository.ServiceContracts.Login;
using System;
using System.Data;

namespace FieldForceWeb.Repository.Services.Login
{
    public class RP_DeleteUserAccount : IRP_DeleteUserAccount
    {
        private readonly SqlDbConnection context;

        public RP_DeleteUserAccount()
        {
            context = new SqlDbConnection();
        }

        public RP_DeleteUserAccount(SqlDbConnection _context)
        {
            context = _context;
        }

		public bool DeleteUserAccount(string userName, string password, string connectionString)
		{
			try
			{
				Parameter parameter = new Parameter();
				parameter.CommandText = "spUserAccountDelete";
				parameter.CommandType = CommandType.StoredProcedure;
				parameter.AddParam("@emailOrMobile", userName);
				parameter.AddParam("@password", password);
				
				DataTable dt = new DataTable();
				context.FillDataTable(connectionString, dt, parameter);

				if (dt != null && dt.Rows.Count > 0 && dt.Columns.Contains("Result"))
				{
					return Convert.ToInt32(dt.Rows[0]["Result"]) > 0;
				}
				return false;
			}
			catch (Exception e)
			{
				ExceptionLog.WriteErrorLog(e);
				throw;
			}
		}
    }
}
