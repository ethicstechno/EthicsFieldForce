using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Login
{
    public interface IRP_DeleteUserAccount
    {
		bool DeleteUserAccount(string userName, string password, string connectionString);
	}
}
