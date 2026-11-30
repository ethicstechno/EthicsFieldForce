using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Report;
using FieldForceWeb.Model.Users;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Report
{
    public interface IRP_MapRoute
    {
        List<UserList> GetUserList(FixedPayload user, string connectionString);
        List<MapRouteList> GetMapRouteList(MapRouteList model, string connectionString);
        List<MapRouteDetailsSummary> GetMapRouteUserDetailsDaySummary(MapRouteDetailsSummary model, string connectionString);
    }
}
