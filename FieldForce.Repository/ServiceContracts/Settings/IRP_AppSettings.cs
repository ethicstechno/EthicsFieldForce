using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Settings;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Settings
{
    public interface IRP_AppSettings
    {
        List<AppSettings> Search(string parameterString, string connectionString);
        AppSettings GetById(decimal uniqueId, string connectionString);
        decimal AppSettingsInsertUpdate(AppSettings appSetting, decimal entryUserMasterId, string entryVersion, string connectionString);
        short Delete(decimal uniqueId, decimal entryUserMasterId, string connectionString);        
    }
}
