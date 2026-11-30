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
    public class RP_LiveLocation : IRP_LiveLocation
    {

        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_LiveLocation()
        {
            context = new SqlDbConnection();
        }

        public RP_LiveLocation(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method      
        public List<LiveLocationList> GetLiveLocationUserWise(LiveLocationList model, string connectionString)
        {
            try
            {
                DataTable dtMapRouteList = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spLiveLocationMap_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;              
                parameter.AddParam("@pUserId", model.UserId);
                parameter.AddParam("@pParameterString", model.ParameterString);                
                context.FillDataTable(connectionString, dtMapRouteList, parameter);
                return dtMapRouteList.ConvertToList<LiveLocationList>();
            }
            catch (Exception)
            {
                throw;
            }
        }

        #endregion

    }
}
