using FieldForceWeb.Model.MoreOption;
using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_City
    {
        List<City> Search(string parameterString, string connectionString, long sourceFormId = 0);
        List<City> SearchbyStateID(decimal stateID, string connectionString);
        City GetById(decimal cityId, string connectionString);
        decimal CityInsertUpdate(CityInsertUpdate city, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal cityId, decimal entryUserMasterId, string connectionString);
        List<TourPlanCity> CitySearchListPageNoWiseGet(CityNamePageNoWise model, string connectionString);
    }
}
