using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_ProductGroupMaster
    {
        List<ProductGroupMaster> Search(string connectionString, long sourceFormId = 0);
        ProductGroupMaster GetById(decimal productMasterId, string connectionString);
        decimal ProductGroupInsertUpdate(ProductGroupMaster productMaster, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal productMasterId, decimal entryUserMasterId, string connectionString);
    }
}
