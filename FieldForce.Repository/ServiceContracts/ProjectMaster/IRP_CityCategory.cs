using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_CityCategory
    {
        List<CityCategory> Search(string parameterString, string connectionString, long sourceFormId = 0);
        CityCategory GetById(decimal cityCategoryId, string connectionString);
        decimal CityCategoryInsertUpdate(CityCategoryInsertUpdate cityCategory, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal cityCategoryId, decimal entryUserMasterId, string connectionString);
    }
}
