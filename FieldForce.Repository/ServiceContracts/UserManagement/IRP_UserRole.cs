using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Model.UserManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.UserManagement
{
    public interface IRP_UserRole
    {
        List<UserRole> Search(string parameterString, string connectionString);
        UserRole GetById(decimal roleId, string connectionString);
        decimal UserRoleInsertUpdate(UserRoleInsertUpdate userRole, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal roleId, decimal entryUserMasterId, string connectionString);
        bool DeleteAllUserRoleDetails(decimal userRoleId, string connectionString);
        decimal InsertUpdate(UserRoleDetails userRoleDetails, string connectionString);
        List<UserRoleDataAccessItem> GetDataAccess(decimal userRoleId, int referenceTableId, string connectionString);
        void SaveDataAccess(decimal userRoleId, int referenceTableId, string recordIds, decimal createdBy, string connectionString);
    }
}
