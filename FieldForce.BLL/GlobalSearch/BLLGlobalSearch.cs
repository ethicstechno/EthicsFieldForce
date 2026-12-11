using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.Services.GlobalSearch;
using System.Net;

namespace FieldForceWeb.BLL.GlobalSearch
{
    public class BLLGlobalSearch
    {
        private readonly RP_GlobalSearch _rp = new();

        public StatusCode Search(string query, int userMasterId, int limit, string connectionString)
        {
            var statusCode = new StatusCode();
            try
            {
                var term = (query ?? string.Empty).Trim();
                if (term.Length < 2)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Data = new List<GlobalSearchResult>();
                    statusCode.Message = "Minimum 2 characters required.";
                    return statusCode;
                }

                int safeLimit = limit <= 0 || limit > 20 ? 5 : limit;
                var results = _rp.Search(term, userMasterId, safeLimit, connectionString);

                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = results;
                statusCode.Message = results.Count > 0 ? MessageResources.DataFound : MessageResources.DataNotFound;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = ex.Message;
            }
            return statusCode;
        }
    }
}
