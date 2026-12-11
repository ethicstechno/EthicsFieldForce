using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Model.UserManagement;
using FieldForceWeb.Model.Users;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.UserManagement
{
    public interface IRP_Users
    {
        List<Users> Search(string parameterString, string connectionString, long sourceFormId = 0);
        Users GetById(decimal usersId, string connectionString);
        decimal UsersInsertUpdate(Users userdetails, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal uniqueId, decimal entryUserMasterId, string connectionString);
    }
}
