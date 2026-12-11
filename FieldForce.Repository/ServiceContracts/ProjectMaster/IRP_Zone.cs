using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_Zone
    {
        List<Zone> Search(string parameterString, string connectionString, long sourceFormId = 0);
        Zone GetById(decimal zoneId, string connectionString);
        decimal ZoneInsertUpdate(ZoneInsertUpdate zone, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal zoneId, decimal entryUserMasterId, string connectionString);
    }
}
