using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_DynamicPage
    {
        public List<MoreOptionMenuList> GetMoreOptionMenuList(FixedUserId useridPayload, string connectionString);
    }
}
