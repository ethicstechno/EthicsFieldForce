using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ProjectMaster
{
    public interface IRP_State
    {
        List<State> Search(string parameterString, string connectionString, long sourceFormId = 0);
        List<State> SearchbyCountry(decimal countryId, string connectionString);
        State GetById(decimal stateId, string connectionString);
        decimal StateInsertUpdate(StateInsertUpdate state, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal stateId, decimal entryUserMasterId, string connectionString);
    }
}
