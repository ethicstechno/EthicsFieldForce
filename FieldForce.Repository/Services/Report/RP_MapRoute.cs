using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Report;
using FieldForceWeb.Model.Users;
using FieldForceWeb.Repository.ServiceContracts.Report;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Report
{
    public class RP_MapRoute : IRP_MapRoute
    {

        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_MapRoute()
        {
            context = new SqlDbConnection();
        }

        public RP_MapRoute(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method

        public List<UserList> GetUserList(FixedPayload user, string connectionString)
        {
            try
            {
                DataTable dtUsersSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsersMap_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", user.UserId);
                parameter.AddParam("@pParameterString", user.ParameterString);
                context.FillDataTable(connectionString, dtUsersSearch, parameter);
                return dtUsersSearch.ConvertToList<UserList>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<MapRouteList> GetMapRouteList(MapRouteList model, string connectionString)
        {
            try
            {
                DataTable dtMapRouteList = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMapRoute_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTripLocationId", model.TripLocationId, DbType.Decimal);
                parameter.AddParam("@pTripId", model.TripId, DbType.Decimal);
                parameter.AddParam("@pStartDate", model.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", model.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pUserId", model.UserId);
                parameter.AddParam("@pParameterString", model.ParameterString);
                context.FillDataTable(connectionString, dtMapRouteList, parameter);
                return dtMapRouteList.ConvertToList<MapRouteList>();
            }
            catch (Exception)
            {
                throw;
            }
        }


        public List<MapRouteDetailsSummary> GetMapRouteUserDetailsDaySummary(MapRouteDetailsSummary model, string connectionString)
        {
            try
            {
                DataTable dtMapRouteList = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMapRouteUserDetailsDaySummary";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pTripLocationId", model.TripLocationId, DbType.Decimal);
                parameter.AddParam("@pTripId", model.TripId, DbType.Decimal);
                parameter.AddParam("@pStartDate", model.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", model.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pUserId", model.UserId);
                parameter.AddParam("@pParameterString", model.ParameterString);
                context.FillDataTable(connectionString, dtMapRouteList, parameter);
                return dtMapRouteList.ConvertToList<MapRouteDetailsSummary>();
            }
            catch (Exception)
            {
                throw;
            }
        }

        #endregion


    }
}
