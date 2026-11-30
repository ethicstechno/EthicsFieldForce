using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_Notification
    {
        public List<Notification> UserNotificationGet(FixedUserId useridPayload, string connectionString, bool isFirebaseAPIStatus = false);
        public UserUnreadCountGet NotificationCountGet(FixedUserId useridPayload, string connectionString);
        public decimal NotificationReadUpdate(NotificationReadUnRead useridPayload, string connectionString);
        public decimal FirebaseAPIStatusRevisedUpdate(decimal notificationDetailsId, string connectionString);
    }
}
