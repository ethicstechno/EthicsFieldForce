using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_Country
    {
        List<Country> Search(string parameterString, string connectionString, long sourceFormId = 0);
        Country GetById(decimal countryId, string connectionString);
        decimal CountryInsertUpdate(CountryInsertUpdate country, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal countryId, decimal entryUserMasterId, string connectionString);
    }
}
