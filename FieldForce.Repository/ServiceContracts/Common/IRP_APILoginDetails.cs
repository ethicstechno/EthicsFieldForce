using FieldForceWeb.Model.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Common
{
    public interface IRP_APILoginDetails
    {
        decimal APILoginDetailsInsert(APILoginDetails objAPILoginDetails, string entryversion, string connectionString);
        decimal APILoginDetailsExpiryCheck(APILoginDetails objAPILoginDetails, int idleTimeInMinute, string connectionString);
        UserFormWiseDefaultSetting UserFormWiseDefaultSettings(UserFormWisePayLoad userFormWisePayLoad, string connectionString);
    }
}
