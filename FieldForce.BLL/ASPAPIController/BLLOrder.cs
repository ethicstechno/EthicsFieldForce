using FieldForceWeb.Helper;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using System.Net;
using System.Data;
using Microsoft.AspNetCore.Http;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLOrder
    {
        #region Private Variable

        IRP_Order rp_Order;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLOrder()
        {
            rp_Order = new RP_Order();
        }
        public BLLOrder(SqlDbConnection context)
        {
            rp_Order = new RP_Order(context);
        }

        #endregion

        #region Public Method
        public StatusCode GetOrderList(OrderListGet ordergetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Order.GetOrderList(ordergetlistget, connectionString);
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
        public StatusCode GetOrderDetails(OrderListDetails ordergetlistget)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Order.GetOrderDetails(ordergetlistget, connectionString);
                if (result != null && result.Count > 0)
                {
                    for (int row = 0; row < result.Count; row++)
                    {
                        if (result[row].OrderId > 0)
                        {
                            ordergetlistget.OrderId = result[row].OrderId;
                            result[row].OrderDetails = rp_Order.GetOrderDetailsByIdWise(ordergetlistget, connectionString);
                        }
                    }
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
        public StatusCode OrderInsertUpdate(Order Order)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                #region File Path set
                string orderFilePath = string.Empty;
                if (Order != null && Order.FilePath != null)
                {
                    if (Order.FilePath.Contains("OrderFilePath") || Order.FilePath.Contains("OrderFilePath") || Order.FilePath.Contains("InquiryFilePath"))
                    {
                        Order.FilePath = Order.FilePath.Replace(Helpers.BaseAPIPathURL + "/", "");
                        Order.FilePath = Order.FilePath;
                    }
                    else
                    {
                        Order.FilePath = GetOrderFilePath(Order.FilePath);
                    }
                }
                string orderFilePath2 = string.Empty;
                if (Order != null && Order.FilePath2 != null)
                {
                    if (Order.FilePath2.Contains("OrderFilePath") || Order.FilePath2.Contains("OrderFilePath") || Order.FilePath2.Contains("InquiryFilePath"))
                    {
                        Order.FilePath2 = Order.FilePath2.Replace(Helpers.BaseAPIPathURL + "/", "");
                        Order.FilePath2 = Order.FilePath2;
                    }
                    else
                    {
                        Order.FilePath2 = GetOrderFilePath(Order.FilePath2);
                    }
                }
                string orderFilePath3 = string.Empty;
                if (Order != null && Order.FilePath3 != null)
                {
                    if (Order.FilePath3.Contains("OrderFilePath") || Order.FilePath3.Contains("OrderFilePath") || Order.FilePath3.Contains("InquiryFilePath"))
                    {
                        Order.FilePath3 = Order.FilePath3.Replace(Helpers.BaseAPIPathURL + "/", "");
                        Order.FilePath3 = Order.FilePath3;
                    }
                    else
                    {
                        Order.FilePath3 = GetOrderFilePath(Order.FilePath3);
                    }
                }
                string orderFilePath4 = string.Empty;
                if (Order != null && Order.FilePath4 != null)
                {
                    if (Order.FilePath4.Contains("OrderFilePath") || Order.FilePath4.Contains("OrderFilePath") || Order.FilePath4.Contains("InquiryFilePath"))
                    {
                        Order.FilePath4 = Order.FilePath4.Replace(Helpers.BaseAPIPathURL + "/", "");
                        Order.FilePath4 = Order.FilePath4;
                    }
                    else
                    {
                        Order.FilePath4 = GetOrderFilePath(Order.FilePath4);
                    }
                }
                #endregion
                rp_Order = new RP_Order(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                
                Order.OrderId = rp_Order.OrderInsertUpdate(Order, connectionString);
                if (Order.OrderId == 0)
                {
                    context.RollbackTransaction();
                    Order.Success = false;
                    Order.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = Order;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ORDER406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }

                if (Order.OrderDetails != null && Order.OrderDetails.Count > 0)
                {
                    for (int row = 0; row < Order.OrderDetails.Count; row++)
                    {
                        if (Order.OrderDetails[row].Quantity > 0)
                        {
                            try
                            {
                                Order.OrderDetails[row].OrderId = Order.OrderId;
                                OrderDetails OrderDetails = Order.OrderDetails[row] as OrderDetails;
                                OrderDetails.UserId = Order.UserId;
                                if (Order.OrderDetails[row].OrderDetailsId == 0 && Order.OrderDetails[row].CurentDocumentDetailsId > 0)
                                {
                                    Order.OrderDetails[row].OrderDetailsId = Order.OrderDetails[row].CurentDocumentDetailsId;
                                }
                                Order.OrderDetails[row].OrderDetailsId = rp_Order.OrderDetailsInsertUpdate(OrderDetails, connectionString, context);
                                if (Order.OrderDetails[row].OrderDetailsId == 0)
                                {
                                    context.RollbackTransaction();
                                    Order.Success = false;
                                    Order.ReturnMessage = "Something went wrong. Please contact the administration.";
                                    statusCode.Data = Order;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Something went wrong. Please contact the administration.";
                                    statusCode.Error.Code = "ORDER406";
                                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                                    return statusCode;
                                }
                                if (Order.OrderDetails[row].OrderDetailsId == -1)
                                {
                                    context.RollbackTransaction();
                                    Order.Success = false;
                                    Order.ReturnMessage = "Can not create Order more then Quotation quantity.";
                                    statusCode.Data = Order;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Can not create Order more then Quotation quantity.";
                                    statusCode.Error.Code = "ORDER406";
                                    statusCode.Error.Message = "Can not create Order more then Quotation quantity.";
                                    return statusCode;
                                }
                            }
                            catch (Exception ex)
                            {
                                if (!(ex.Message.Contains("S :")))
                                {
                                    context.RollbackTransaction();
                                    Order.Success = false;
                                    Order.ReturnMessage = ex.Message.ToString();
                                    statusCode.Data = Order;
                                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                                    statusCode.Error = new Error();
                                    statusCode.Error.GetExceptionError(ex.Message);
                                    ExceptionLog.WriteErrorLog(ex);
                                    return statusCode;
                                }
                            }
                        }
                        else
                        {
                            if (Order.OrderDetails[row].OrderDetailsId == 0 && Order.OrderDetails[row].CurentDocumentDetailsId > 0)
                            {
                                Order.OrderDetails[row].OrderDetailsId = Order.OrderDetails[row].CurentDocumentDetailsId;
                            }
                            if (Order.OrderDetails[row].OrderDetailsId > 0)
                            {
                                OrderDetailsDelete orderdetailsdelete = new OrderDetailsDelete();
                                orderdetailsdelete.OrderDetailsId = Order.OrderDetails[row].OrderDetailsId;
                                orderdetailsdelete.UserId = Order.OrderDetails[row].UserId;
                                orderdetailsdelete.ParameterString = Order.OrderDetails[row].ParameterString;
                                decimal mInquiryDetailsId = rp_Order.OrderDetailsDelete(orderdetailsdelete, connectionString);
                                if (mInquiryDetailsId == 0)
                                {
                                    context.RollbackTransaction();
                                    Order.Success = false;
                                    Order.ReturnMessage = "Something went wrong. Please contact the administration.";
                                    statusCode.Data = Order;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Something went wrong. Please contact the administration.";
                                    statusCode.Error.Code = "INQRYR406";
                                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                                    return statusCode;
                                }
                            }
                        }
                    }
                }

                context.CommitTransaction();

                Order.Success = true;
                Order.ReturnMessage = "Order Add/Update Succesfully.";
                statusCode.Data = Order;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Order Add/Update Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    Order.OrderId = Convert.ToInt64(0);
                    Order.Success = true;
                    Order.ReturnMessage = "Order Add/Update Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = Order;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Order Add/Update Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    Order.Success = false;
                    Order.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = Order;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode OrderDelete(OrderListDelete orderlistdelete)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Order = new RP_Order(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                orderlistdelete.OrderId = rp_Order.OrderDelete(orderlistdelete, connectionString);
                if (orderlistdelete.OrderId == 0)
                {
                    orderlistdelete.Success = false;
                    orderlistdelete.ReturnMessage = "Something went wrong. Please contact the administration.";
                    orderlistdelete.OrderId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ORDER406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                orderlistdelete.Success = true;
                orderlistdelete.ReturnMessage = "Order Deleted Succesfully.";
                statusCode.Data = orderlistdelete;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Order Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    orderlistdelete.Success = true;
                    orderlistdelete.ReturnMessage = "Order Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = orderlistdelete;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Order Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    orderlistdelete.Success = false;
                    orderlistdelete.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = orderlistdelete;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode OrderDetailsDelete(OrderDetailsDelete orderdetailsdelete)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Order = new RP_Order(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                orderdetailsdelete.OrderDetailsId = rp_Order.OrderDetailsDelete(orderdetailsdelete, connectionString);
                if (orderdetailsdelete.OrderDetailsId == 0)
                {
                    orderdetailsdelete.Success = false;
                    orderdetailsdelete.ReturnMessage = "Something went wrong. Please contact the administration.";
                    orderdetailsdelete.OrderDetailsId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ORDER406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                orderdetailsdelete.Success = true;
                orderdetailsdelete.ReturnMessage = "Order Deleted Succesfully.";
                statusCode.Data = orderdetailsdelete;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Order Details Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    orderdetailsdelete.Success = true;
                    orderdetailsdelete.ReturnMessage = "Order Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = orderdetailsdelete;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Order Details Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    orderdetailsdelete.Success = false;
                    orderdetailsdelete.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = orderdetailsdelete;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode GetProductGroupList(ProductGroupList product)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Order.GetProductGroupList(product, connectionString);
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
        public StatusCode GetProductList(ProductList product)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Order.GetProductList(product, connectionString);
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
        public StatusCode GetProductListPageNoWise(ProductList product)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Order.GetProductListPageNoWise(product, connectionString);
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
        public StatusCode GetOrderStatusTimeLine(long orderId)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Order.GetOrderStatusTimeLine(orderId, connectionString);
                if (result != null)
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
        #endregion

        #region "Public/Private Functions"
        private string GetOrderFilePath(string orderFilePathString)
        {
            string orderFilePath = "";

            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            orderFilePath = Path.Combine(Helpers.OrderFilePath, myfilename + ".jpeg");            
            string accountReturnFilePath = orderFilePath.Replace(@"wwwroot/", "");
            if (orderFilePathString == "" || orderFilePathString.ToLower() == "string")
            {
                accountReturnFilePath = "";
            }
            else
            {
                orderFilePathString = orderFilePathString.Substring(orderFilePathString.IndexOf(',') + 1);
                var bytess = Convert.FromBase64String(orderFilePathString);
                using (var imageFile = new FileStream(orderFilePath, FileMode.Create))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            var pathToRemove = Helpers.UserPhotosPath;
            if (orderFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            pathToRemove = Helpers.BaseAPIPathURL;
            if (orderFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            return accountReturnFilePath;
        }
        #endregion

    }
}
