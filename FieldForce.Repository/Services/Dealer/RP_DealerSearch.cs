using FieldForceWeb.Helper;
using FieldForceWeb.Repository.ServiceContracts.Dealer;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Dealer
{
    public class RP_DealerSearch : IRP_DealerSearch
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion
        #region Constructor
        public RP_DealerSearch()
        {
            context = new SqlDbConnection();
        }
        public RP_DealerSearch(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        public DataTable DealerListing(int pageNo, string connectionString, string entryDateTime, string editDateTime)
        {
            try
            {
                DataTable ds = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDealerDetailsGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pPageNo", pageNo);
                parameter.AddParam("@pEntryDateTime", entryDateTime);
                parameter.AddParam("@pUpdateDateTime", editDateTime);
                context.FillDataTable(connectionString, ds, parameter);
                return ds;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
        }
    }
}
