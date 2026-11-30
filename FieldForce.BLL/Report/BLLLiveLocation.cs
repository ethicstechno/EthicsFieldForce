using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository.Services.Dropdown;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.ASPAPIController;
using System.Data;
using FieldForceWeb.Repository.ServiceContracts.Dropdown;
using FieldForceWeb.Repository.ServiceContracts.Report;
using FieldForceWeb.Repository.Services.Report;
using Newtonsoft.Json;
using System.Collections.Specialized;
using FieldForceWeb.Model.Report;

namespace FieldForceWeb.BLL.Report
{
    public class BLLLiveLocation
    {
        #region Private Variable

        IRP_LiveLocation rp_LiveLocation;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLLiveLocation()
        {
            rp_LiveLocation = new RP_LiveLocation();
        }
        public BLLLiveLocation(SqlDbConnection context)
        {
            rp_LiveLocation = new RP_LiveLocation(context);
        }

        #endregion

        #region Public Methods       
        public StatusCode GetLiveLocationUserWise(LiveLocationList model)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var mapRouteData = rp_LiveLocation.GetLiveLocationUserWise(model, connectionString);
                if (mapRouteData != null && mapRouteData.Count > 0)
                {
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = mapRouteData;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                }

            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        #endregion

    }
}

