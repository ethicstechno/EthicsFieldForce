using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class Notification
    {
        public decimal NotificationId { get; set; }
        public decimal FromUserMasterId { get; set; }
        public string FromUserName { get; set; }
        public decimal ToUserMasterId { get; set; }
        public string ToUserName { get; set; }
        public string SentDateTime { get; set; }       
        public string MessageSentDevice { get; set; }       
        public int NotificationType { get; set; }     
        public string NotificationMessage { get; set; }
        public string NotificationTitle { get; set; }       
        public bool IsRead { get; set; }
        public string ReadDatetime { get; set; }
        public string TableName { get; set; }
        public decimal TransactionId { get; set; }
        public decimal FormId { get; set; }
        public string DeviceToken { get; set; }
        public decimal NotificationDetailsId { get; set; }
    }

    public class NotificationReadUnRead : FixedUserId
    {
        public decimal NotificationDetailsId { get; set; }
        public int IsReadAll { get; set; } = 0;
    }

    public class NotificationReadUnReadResponse : ResponseMessage
    {
        public decimal NotificationDetailsId { get; set; }
        public decimal UserId { get; set; }
    }    
    public class UserUnreadCountGet
    {
        //public string ToUserMasterId { get; set; }
        //public string ToUserName { get; set; }
        public int UnreadCount { get; set; }
        public int TotalCount { get; set; }

    }

 
}
