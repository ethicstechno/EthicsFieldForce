using System.Collections.Generic;
using System.Data;
using FieldForceWeb.Model.Dashboard;

namespace FieldForceWeb.Repository.ServiceContracts.Dashboard
{
    public interface IRP_DashboardConfig
    {
        DataSet GetDashboardLayout(decimal dashboardComponentId, decimal formId, string connectionString);
        DataSet GetDashboardComponentFilter(decimal dashboardComponentId, string connectionString);
        DashboardComponent? DashboardComponentGet(decimal dashboardComponentId, decimal formId, string connectionString);
        decimal DashboardComponentInsertUpdate(DashboardComponent modal, string connectionString, decimal entryUserMasterId, string entryVersion, SqlDbConnection context);
        bool DashboardComponentDelete(DashboardDeleteRequest masterDelete, string connectionString);
        decimal DashboardComponentFilterInsertUpdate(DashboardComponentFilter modal, string connectionString);
        bool DashboardComponentFilterDelete(decimal filterId, decimal dashboardComponentId, decimal userMasterId, string deletedDeviceId, string connectionString);
        DataSet GetDashboardData(string spName, Dictionary<string, object> parameters, string connectionString);
        DashboardPagedResult<Dictionary<string, object?>> DashboardComponentList(DashboardSearchRequest request, string connectionString);
        DataSet DashboardFilterLookupSearch(string searchString, string connectionString);
        DataSet DashboardFilterLookupCodeSearch(string searchString, string connectionString);
    }
}
