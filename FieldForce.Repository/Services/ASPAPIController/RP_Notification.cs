using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ASPAPIController
{
    public class RP_Notification : IRP_Notification
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Notification()
        {
            context = new SqlDbConnection();
        }

        public RP_Notification(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method

        public List<Notification> UserNotificationGet(FixedUserId useridPayload, string connectionString, bool isFirebaseAPIStatus = false)
        {
            DataTable dtMoreOptionMenuList = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserNotification_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", useridPayload.UserId);
				parameter.AddParam("@pIsFirebaseAPIStatus", isFirebaseAPIStatus);
				context.FillDataTable(connectionString, dtMoreOptionMenuList, parameter);
                return dtMoreOptionMenuList.ConvertToList<Notification>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Notification>();
        }

        public UserUnreadCountGet NotificationCountGet(FixedUserId useridPayload, string connectionString)
        {
            DataTable dtMoreOptionMenuList = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spNotificationCount_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", useridPayload.UserId);
                context.FillDataTable(connectionString, dtMoreOptionMenuList, parameter);
                return dtMoreOptionMenuList.ConvertToModel<UserUnreadCountGet>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new UserUnreadCountGet();
        }

        public decimal NotificationReadUpdate(NotificationReadUnRead useridPayload, string connectionString)
        {
            try
            {

                Parameter parameter = new Parameter();
                parameter.CommandText = "spNotificationReadUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pNotificationDetailsId", useridPayload.NotificationDetailsId, DbType.Decimal);
                parameter.AddParam("@pIsReadAll", useridPayload.IsReadAll, DbType.Decimal);
                parameter.AddParam("@pUserId", useridPayload.UserId, DbType.Decimal);
                parameter.AddParam("@pReturnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    useridPayload.NotificationDetailsId = Convert.ToDecimal(arrayList[0]);
                }
                return useridPayload.NotificationDetailsId;
            }
            catch (Exception)
            {
                throw;
            }
        }

        public decimal FirebaseAPIStatusRevisedUpdate(decimal notificationDetailsId, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spNotificationResetFirebaseAPIStatusUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pNotificationDetailsId", notificationDetailsId, DbType.Decimal);               
                parameter.AddParam("@pReturnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    notificationDetailsId = Convert.ToDecimal(arrayList[0]);
                }
                return notificationDetailsId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        #endregion
    }
}
