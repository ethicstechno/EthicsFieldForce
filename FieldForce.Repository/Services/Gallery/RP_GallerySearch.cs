using FieldForceWeb.Helper;
using FieldForceWeb.Model.CatalogueDetails;
using FieldForceWeb.Model.Gallery;
using FieldForceWeb.Model.Report;
using FieldForceWeb.Repository.ServiceContracts.Gallery;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Gallery
{
    public class RP_GallerySearch : IRP_GallerySearch
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion
        #region Constructor
        public RP_GallerySearch()
        {
            context = new SqlDbConnection();
        }
        public RP_GallerySearch(SqlDbConnection _context)
        {
            context = _context;
        }

        public DataTable GalleryListing(int type, string connectionString, string entryDateTime, string editDateTime)
        {
            try
            {
                DataTable ds = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spGalleryDetailsGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pMediatype", type);
                parameter.AddParam("@pMediaEntryDateTime", entryDateTime);
                parameter.AddParam("@pMediaEditDateTime", editDateTime);
                context.FillDataTable(connectionString, ds, parameter); 
                return ds;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
        }
        #endregion
   }
}
