using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLNotification
    {
        #region Private Variable

        IRP_Notification rp_Notification;
        private readonly string connectionString = Helpers.ConnectionString;
        
        #endregion

        #region Constructor

        public BLLNotification()
        {
            rp_Notification = new RP_Notification();
        }
        public BLLNotification(SqlDbConnection context)
        {
            rp_Notification = new RP_Notification(context);
        }

        #endregion

        #region Public Method
             
        public StatusCode UserNotificationGet(FixedUserId useridPayload, bool isFirebaseAPIStatus = false)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Notification.UserNotificationGet(useridPayload, connectionString, isFirebaseAPIStatus);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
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

        public StatusCode NotificationCountGet(FixedUserId useridPayload)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Notification.NotificationCountGet(useridPayload, connectionString);
                if (result != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                statusCode.Code = (int)HttpStatusCode.BadRequest;
                statusCode.Message = MessageResources.DataNotFound;
                statusCode.Error.Message = MessageResources.DataNotFound;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }

        public StatusCode NotificationReadUpdate(NotificationReadUnRead useridPayload)
        {
            StatusCode statusCode = new StatusCode();
            NotificationReadUnReadResponse response = new NotificationReadUnReadResponse();
            try
            {               
                decimal resultvalue = rp_Notification.NotificationReadUpdate(useridPayload, connectionString);
                if (resultvalue != null && resultvalue > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "update successfully";
                    response.ReturnMessage = "Notification Read Successfully";
                    response.Success = true;
                    response.NotificationDetailsId = useridPayload.NotificationDetailsId;
                    response.UserId = useridPayload.UserId;
                    statusCode.Data = response;
                    return statusCode;
                }   
                else
                {
                    statusCode.Message = "Something went wrong to read notification";
                    response.ReturnMessage = "Something went wrong to read notification";
                    response.Success = false;
                    response.NotificationDetailsId = useridPayload.NotificationDetailsId;
                    response.UserId = useridPayload.UserId;
                    statusCode.Data = response;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
                response.ReturnMessage = e.Message;
                response.Success = false;
                response.NotificationDetailsId = useridPayload.NotificationDetailsId;
                response.UserId = useridPayload.UserId;
                statusCode.Data = response;
            }

            return statusCode;
        }

        public StatusCode FirebaseAPIStatusRevisedUpdate(decimal notificationDetailsId)
        {
            StatusCode statusCode = new StatusCode();
            NotificationReadUnReadResponse response = new NotificationReadUnReadResponse();
            try
            {
                decimal resultvalue = rp_Notification.FirebaseAPIStatusRevisedUpdate(notificationDetailsId, connectionString);
                if (resultvalue != null && resultvalue > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Reset successfully";
                    response.ReturnMessage = "Notification Reset Flag Successfully";
                    response.Success = true;
                    response.NotificationDetailsId = notificationDetailsId;
                    response.UserId = 0;
                    statusCode.Data = response;
                    return statusCode;
                }
                else
                {
                    statusCode.Message = "Something went wrong to reset notification";
                    response.ReturnMessage = "Something went wrong to reset notification";
                    response.Success = false;
                    response.NotificationDetailsId = notificationDetailsId;
                    response.UserId = 0;
                    statusCode.Data = response;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
                response.ReturnMessage = e.Message;
                response.Success = false;
                response.NotificationDetailsId = notificationDetailsId;
                response.UserId = 0;
                statusCode.Data = response;
            }

            return statusCode;
        }

        #endregion
    }
}
