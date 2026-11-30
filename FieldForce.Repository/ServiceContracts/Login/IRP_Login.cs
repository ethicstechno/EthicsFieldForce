using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Login;
using FieldForceWeb.Model.Report;
using FieldForceWeb.Model.Users;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Login
{
    public interface IRP_Login
    {
        public DataTable UserLogin(string userName, string password, string connectionString);
		public List<Users> UserVerify(string userName, string connectionString);
		public decimal ChangePassword(LoginResponseModel userMaster, string connectionString);
	}
}
