using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.GlobalSearch;
using System.Data;

namespace FieldForceWeb.Repository.Services.GlobalSearch
{
    public class RP_GlobalSearch : IRP_GlobalSearch
    {
        private readonly SqlDbConnection _context = new();

        public List<GlobalSearchResult> Search(string query, int userMasterId, int limit, string connectionString)
        {
            var dt = new DataTable();
            var parameter = new Parameter
            {
                CommandText = "ECSP_GlobalSearch",
                CommandType = CommandType.StoredProcedure
            };
            parameter.AddParam("@q", query ?? string.Empty, DbType.String);
            parameter.AddParam("@userMasterId", userMasterId, DbType.Int32);
            parameter.AddParam("@limit", limit, DbType.Int32);

            _context.FillDataTable(connectionString, dt, parameter);
            return dt.ConvertToList<GlobalSearchResult>();
        }
    }
}
