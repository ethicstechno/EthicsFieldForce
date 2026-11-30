using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Common;
using FieldForceWeb.Repository.Services.Common;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.Common
{
    public class BLLAPILoginDetails
    {
        #region Private Variable                
        IRP_APILoginDetails rp_APILoginDetails;
        #endregion

        #region Constructor

        public BLLAPILoginDetails()
        {
            rp_APILoginDetails = new RP_APILoginDetails();
        }
        public BLLAPILoginDetails(SqlDbConnection context)
        {
            rp_APILoginDetails = new RP_APILoginDetails(context);
        }

        #endregion

        #region Public Method
        public StatusCode APIEntryPoint(string getToken, string json, string apiName)
        {
            StatusCode statusCode = new StatusCode();
            #region Api Login Details Add
            try
            {
                APILoginDetails objAPILoginDetails = new APILoginDetails();
                objAPILoginDetails.APIName = apiName;
                objAPILoginDetails.TokenValue = getToken;
                objAPILoginDetails.RequestedValue = json.ToString();
                statusCode = APILoginDetailsInsert(objAPILoginDetails);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            return statusCode;
        }

        public StatusCode APILoginDetailsInsert(APILoginDetails objAPILoginDetails)
        {
            SqlDbConnection dbConnection = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            if (Helpers.IsWriteLog == "1")
            {
                dbConnection.BeginTransaction(Helpers.ConnectionString, IsolationLevel.Serializable);
                try
                {
                    decimal IsExpiredToken = rp_APILoginDetails.APILoginDetailsInsert(objAPILoginDetails, Helpers.Version, Helpers.ConnectionString);

                    if (IsExpiredToken == 1)
                    {
                        dbConnection.CommitTransaction();
                        statusCode.Code = (int)HttpStatusCode.OK;
                        statusCode.Message = MessageResources.RecordSave;
                        statusCode.Data = null;
                    }
                    else
                    {
                        dbConnection.RollbackTransaction();
                        statusCode.Code = (int)HttpStatusCode.InternalServerError;
                        statusCode.Message = MessageResources.RecordNotSave;
                        statusCode.Data = null;

                    }
                    return statusCode;
                }
                catch (Exception e)
                {
                    dbConnection.RollbackTransaction();
                    ExceptionLog.WriteErrorLog(e);
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Message = e.Message;
                }
            }
            else
            {
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Skip to insert because of IsWriteLog flag is 0";
                statusCode.Data = null;
            }
            return statusCode;
        }

        public StatusCode APILoginDetailsExpiryCheck(APILoginDetails objAPILoginDetails)
        {
            SqlDbConnection dbConnection = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            if (Helpers.IsWriteLog == "1")
            {
                try
                {
                    int idleTimeInMinute = 0;
                    int.TryParse(Helpers.IdleTimeInMinute, out idleTimeInMinute);
                    decimal IsExpiredToken = rp_APILoginDetails.APILoginDetailsExpiryCheck(objAPILoginDetails, idleTimeInMinute, Helpers.ConnectionString);

                    if (IsExpiredToken == 1)
                    {
                        statusCode.Code = (int)HttpStatusCode.OK;
                        statusCode.Message = MessageResources.DataFound;
                        statusCode.Data = null;
                    }
                    else
                    {
                        statusCode.Code = (int)HttpStatusCode.Unauthorized;
                        statusCode.Message = MessageResources.DataNotFound;
                        statusCode.Data = null;

                    }
                    return statusCode;
                }
                catch (Exception e)
                {
                    ExceptionLog.WriteErrorLog(e);
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Message = e.Message;
                }
            }
            else
            {
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Skip to insert because of IsWriteLog flag is 0";
                statusCode.Data = null;
            }
            return statusCode;
        }
        public StatusCode UserFormWiseDefaultSetting(UserFormWisePayLoad userFormWisePayLoad)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var response = rp_APILoginDetails.UserFormWiseDefaultSettings(userFormWisePayLoad, Helpers.ConnectionString);
                if (response != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = response;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        #endregion

    }
}
