using FieldForceWeb.Helper;
using FieldForceWeb.Model.CatalogueDetails;
using FieldForceWeb.Repository.ServiceContracts.CatalogueDetails;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.CatalogueDetails
{
    public class RP_CatalogueSearch : IRP_CatalogueSearch
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion
        #region Constructor
        public RP_CatalogueSearch()
        {
            context = new SqlDbConnection();
        }
        public RP_CatalogueSearch(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion
        public List<CatalogueSearchDetail> CatalogueSearchList(string searchCriteria, string connectionString)
        {
            try
            {
                DataTable dtGeneralMaster = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCatalogueDetailsGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@SearchCretiria", searchCriteria);
                context.FillDataTable(connectionString, dtGeneralMaster, parameter);
                return dtGeneralMaster.ConvertToList<CatalogueSearchDetail>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
        }
        public List<CatalogueSearchDetail> CatalogueListing(int type, long userMasterId, string parameterString, string connectionString)
        {
            try
            {
                DataTable dtGeneralMaster = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCatalogueListingDetails";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@type", type);
                parameter.AddParam("@userMasterId", userMasterId);
                parameter.AddParam("@parameterString", parameterString);
                context.FillDataTable(connectionString, dtGeneralMaster, parameter);
                return dtGeneralMaster.ConvertToList<CatalogueSearchDetail>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
        }
    }
}
