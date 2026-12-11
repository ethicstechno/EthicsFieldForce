using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_Department
    {
        List<Department> Search(string parameterString, string connectionString, long sourceFormId = 0);
        Department GetById(decimal departmentId, string connectionString);
        decimal DepartmentInsertUpdate(DepartmentInsertUpdate department, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal departmentId, decimal entryUserMasterId, string connectionString);
    }
}
