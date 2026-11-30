using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Master
{
    public interface IRP_CategoryMaster
    {
        public List<CategoryMaster> GetCategoryMasterList(CategoryMasterGet categoryMaster, string connectionString);
    }
}
