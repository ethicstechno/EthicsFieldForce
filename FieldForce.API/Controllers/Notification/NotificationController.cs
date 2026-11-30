using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Dashboard;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.Master
{
    public class NotificationController : BaseController
    {
        #region Private Variable

        BLLAPILoginDetails bllAPILoginDetails;
        BLLNotification bllNotification;
        private readonly FirebaseMessagingService _firebaseMessagingService;
        #endregion
        #region Constructor
        public NotificationController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;            
            bllAPILoginDetails = new BLLAPILoginDetails();
            bllNotification = new BLLNotification();
            _firebaseMessagingService = new FirebaseMessagingService(hostingEnvironment);
        }
        #endregion

        [HttpPost]
        [Route("api/usernotificationget")]
        public List<Notification> OnUserNotificationGet([FromBody] FixedUserId useridPayload)
        {
            if (useridPayload == null)
            {
                useridPayload = new FixedUserId();
            }
            List<Notification> myAccountMasterList = new List<Notification>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(useridPayload);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/usernotificationget");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var result = bllNotification.UserNotificationGet(useridPayload);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Notification>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Notification>());
        }

        [HttpPost]
        [Route("api/notificationcountget")]
        public UserUnreadCountGet OnNotificationCountGet([FromBody] FixedUserId useridPayload)
        {

            if (useridPayload == null)
            {
                useridPayload = new FixedUserId();
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(useridPayload);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/notificationcountget");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var response = bllNotification.NotificationCountGet(useridPayload);
                if (response != null)
                {
                    return (response.Data as UserUnreadCountGet);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }

            return (new UserUnreadCountGet());

        }
        /// <summary>
        /// developer firebase token
        /// </summary>
        /// <param name="request"></param>
        /// <returns></returns>
        [HttpPost("send-notification")]
        public async Task<IActionResult> SendNotification([FromBody] NotificationRequest request)
        {
            // Use FirebaseMessagingService to send a notification
            var response = await _firebaseMessagingService.SendNotificationAsync(
                request.Token, request.Title, request.Body
            );

            return Ok(new { MessageId = response });
        }
        //[HttpPost]
        //[Route("api/NotificationReadUpdate/update")]
        //public IActionResult OnNotificationReadUpdate([FromBody] NotificationReadUnRead useridPayload)
        //{

        //    if (useridPayload == null)
        //    {
        //        useridPayload = new NotificationReadUnRead();
        //    }
        //    #region Api Login Details Add    
        //    try
        //    {
        //        string json = JsonConvert.SerializeObject(useridPayload);
        //        StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/NotificationReadUpdate/update");
        //    }
        //    catch (Exception ex)
        //    {
        //        ExceptionLog.WriteErrorLog(ex);
        //    }
        //    #endregion

        //    try
        //    {
        //        var response = bllNotification.NotificationReadUpdate(useridPayload);
        //        if (response != null)
        //        {
        //            response.CurrentDateTime = Helpers.GetUTCWiseCurrentDatime();
        //            //return (response.Data as List<UserUnreadCountGet>);
        //        }
        //    }
        //    catch (Exception ex)
        //    {
        //        ExceptionLog.WriteErrorLog(ex);
        //    }

        //    return 0k(response);

        //}

        [HttpPost]
        [Route("api/notificationreadupdate")]
        public NotificationReadUnReadResponse OnNotificationReadUpdate([FromBody] NotificationReadUnRead useridPayload)
        {
            NotificationReadUnReadResponse objResponse = new NotificationReadUnReadResponse();
            if (useridPayload == null)
            {
                useridPayload = new NotificationReadUnRead();             
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(useridPayload);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/notificationreadupdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllNotification.NotificationReadUpdate(useridPayload);
                if (result != null && result.Data != null)
                {
                    objResponse = (result.Data as NotificationReadUnReadResponse);
                    return objResponse;
                }
            }
            catch (Exception ex)
            {
                objResponse.ReturnMessage = ex.Message.ToString();
                ExceptionLog.WriteErrorLog(ex);
                
            }
            objResponse.UserId = useridPayload.UserId;
            objResponse.NotificationDetailsId = useridPayload.NotificationDetailsId;
            objResponse.Success = false;            
            return objResponse;
        }
    }
}
