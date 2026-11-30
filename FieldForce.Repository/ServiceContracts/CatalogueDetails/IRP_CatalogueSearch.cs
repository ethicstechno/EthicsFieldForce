using FieldForceWeb.Model.CatalogueDetails;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.CatalogueDetails
{
    public interface IRP_CatalogueSearch
    {
        List<CatalogueSearchDetail> CatalogueSearchList(string searchCriteria, string connectionString);
        List<CatalogueSearchDetail> CatalogueListing(int type, long userMasterId, string parameterString, string connectionString);
    }
}
