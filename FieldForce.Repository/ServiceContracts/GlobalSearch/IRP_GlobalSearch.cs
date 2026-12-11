using FieldForceWeb.Model.Common;

namespace FieldForceWeb.Repository.ServiceContracts.GlobalSearch
{
    public interface IRP_GlobalSearch
    {
        List<GlobalSearchResult> Search(string query, int userMasterId, int limit, string connectionString);
    }
}
