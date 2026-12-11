using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_VehicleType
    {
        List<VehicleType> Search(string parameterString, string connectionString, long sourceFormId = 0);
        VehicleType GetById(decimal vehicleTypeId, string connectionString);
        decimal VehicleTypeInsertUpdate(VehicleTypeInsertUpdate vehicleType, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal vehicleTypeId, decimal entryUserMasterId, string connectionString);
    }
}
