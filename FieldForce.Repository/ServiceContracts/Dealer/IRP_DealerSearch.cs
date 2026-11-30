using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Dealer
{
    public interface IRP_DealerSearch
    {
        DataTable DealerListing(int pageNo,string connectionString, string entryDateTime, string editDateTime);//, string editDateTime
    }
}
