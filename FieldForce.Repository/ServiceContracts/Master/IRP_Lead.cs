using FieldForceWeb.Model.CatalogueDetails;
using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Master
{
    public interface IRP_Lead
    {
        public long LeadInsertUpdate(LeadInsertUpdate lead, decimal entryUserMasterId, string connectionString);
        public long LeadDetailsInsertUpdate(LeadDetailsInsertUpdate leadDetails, decimal entryUserMasterId, string connectionString, SqlDbConnection context);
        DataTable LeadListing( long userMasterId, string connectionString);
    }
}
