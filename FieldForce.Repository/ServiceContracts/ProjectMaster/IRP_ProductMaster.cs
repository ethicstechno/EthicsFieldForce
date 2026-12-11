using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_ProductMaster
    {
        List<ProductMaster> Search(string parameterString, string connectionString, long sourceFormId = 0);
        ProductMaster GetById(decimal productMasterId, string connectionString);
        decimal ProductInsertUpdate(ProductMaster productMaster, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal productMasterId, decimal entryUserMasterId, string connectionString);
        List<ProductGroupMaster> ProductGroupList(decimal ProductGroupId, string connectionString);
    }
}
