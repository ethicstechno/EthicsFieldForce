using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.UserManagement
{
    public interface IRP_UserProfile
    {
        public List<User> GetSubOrdinateUserList(User user, string connectionString);
    }
}
