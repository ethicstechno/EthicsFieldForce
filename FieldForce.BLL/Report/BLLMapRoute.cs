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
    public class BLLMapRoute
    {
        #region Private Variable

        IRP_MapRoute rp_MapRoute;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLMapRoute()
        {
            rp_MapRoute = new RP_MapRoute();
        }
        public BLLMapRoute(SqlDbConnection context)
        {
            rp_MapRoute = new RP_MapRoute(context);
        }

        #endregion

        #region Public Methods

        public StatusCode GetUserList(FixedPayload user, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                //if (!string.IsNullOrEmpty(parameterString))
                //{
                //    parameterString = string.Format("CM.RoleName  like '%{0}%'", parameterString);
                //}
                var dtUsers = rp_MapRoute.GetUserList(user, connectionString);
                if (dtUsers != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtUsers;
                }
                else
                {
                    statusCode.Data = new List<UserList>();
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "UsersDET404";
                    statusCode.Error.Message = "Users details not found.";
                    statusCode.Message = "Users details not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Data = new List<UserList>();
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                statusCode.Message = ex.Message;
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public StatusCode GetMapRouteList(MapRouteList model)
        {
            StatusCode statusCode = new StatusCode();        
            try
            {
                var mapRouteData = rp_MapRoute.GetMapRouteList(model, connectionString);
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

        public StatusCode GetMapRouteUserDetailsDaySummary(MapRouteDetailsSummary model)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var mapRouteData = rp_MapRoute.GetMapRouteUserDetailsDaySummary(model, connectionString);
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

