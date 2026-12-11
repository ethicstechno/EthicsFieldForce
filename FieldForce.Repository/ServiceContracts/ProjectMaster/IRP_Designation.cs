using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_Designation
    {
        List<Designation> Search(string parameterString, string connectionString, long sourceFormId = 0);
        Designation GetById(decimal designationId, string connectionString);
        decimal DesignationInsertUpdate(DesignationInsertUpdate designation, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal designationId, decimal entryUserMasterId, string connectionString);
    }
}
