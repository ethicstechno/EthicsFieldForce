using FieldForceWeb.Model.UserManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.MenuMaster
{
    public interface IRP_MenuMaster
    {
        List<FieldForceWeb.Model.MenuMaster.MenuMaster> Get(decimal userRoleId, string connectionString, Int16 isAppReportFlag);
        List<UserRoleDetails> GetByUserRight(decimal userRoleId, string connectionString, Int16 isAppReportFlag);
    }
}
