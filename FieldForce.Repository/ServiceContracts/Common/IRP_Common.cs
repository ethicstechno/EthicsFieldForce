using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Common
{
    public interface IRP_Common
    {
        public NoOfCountRecordModel NoOfRecordCountGet(string tableName, decimal dropdownMasterId, string AccountIdentification, string connectionString);

    }
}
