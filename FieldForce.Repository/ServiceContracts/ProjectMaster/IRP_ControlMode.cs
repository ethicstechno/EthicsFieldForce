using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_ControlMode
    {
        List<ControlMode> Search(string parameterString, string connectionString, long sourceFormId = 0);
        ControlMode GetById(decimal controlModeId, string connectionString);
        decimal ControlModeInsertUpdate(ControlModeInsertUpdate controlMode, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal controlModeId, decimal entryUserMasterId, string connectionString);
    }
}
