using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Transaction;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using System.Net;

namespace FieldForceWeb.BLL.Transaction
{
    public class BLLDealerOrder
    {
        #region Private Members   
        IRP_Order rp_Order;
        private readonly string connectionString = Helpers.ConnectionString;
        #endregion

        #region Constructors
        public BLLDealerOrder()
        {
            rp_Order = new RP_Order();
        }
        public BLLDealerOrder(SqlDbConnection context)
        {
            rp_Order = new RP_Order(context);
        }
        #endregion

        #region Public Methods
        public StatusCode GetOrderDetails(decimal id)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                OrderListDetails orderListDetails = new OrderListDetails();
                orderListDetails.OrderId = Convert.ToInt32(id);
                var dealerOrderDetails = rp_Order.GetOrderDetailsByIdWise(orderListDetails, connectionString);
                if(dealerOrderDetails != null && dealerOrderDetails.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = dealerOrderDetails;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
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

        public StatusCode GetOrderDetailsSession(decimal id)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                DealerOrderDetails orderListDetails = new DealerOrderDetails();
                orderListDetails.OrderId = Convert.ToInt32(id);
                var dealerOrderDetails = rp_Order.GetOrderDetailsByIdWiseSession(orderListDetails, connectionString);
                if (dealerOrderDetails != null && dealerOrderDetails.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = dealerOrderDetails;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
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