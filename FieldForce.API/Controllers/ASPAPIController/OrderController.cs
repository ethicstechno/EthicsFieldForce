using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class OrderController : BaseController
    {
        #region Private Variable
        BLLOrder bllOrder;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public OrderController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllOrder = new BLLOrder();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Method
        [HttpPost]
        [Route("api/Order/GetOrderList")]
        public List<Order> GetOrderList([FromBody] OrderListGet orderlistget)
        {
            if (orderlistget == null)
            {
                orderlistget = new OrderListGet();
            }
            List<Order> myOrderList = new List<Order>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(orderlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Order/GetOrderList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                orderlistget.FromDate = orderlistget.FromDate.ToDateConvertYYYYMMDD();
                orderlistget.ToDate = orderlistget.ToDate.ToDateConvertYYYYMMDD();
                var result = bllOrder.GetOrderList(orderlistget);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Order>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Order>());
        }

        //    List<Order> myOrderList = new List<Order>();

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[6];
        //    array[0] = "spOrderList_Get";
        //    array[1] = "@pOrderId~" + order.OrderId;
        //    array[2] = "@pUserId~" + order.UserId;
        //    array[3] = "@pAccountMasterId~" + order.AccountMasterId;
        //    array[4] = "@pStartDate~" + order.FromDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
        //    array[5] = "@pEndDate~" + order.ToDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Order oOrder = new Order();
        //                oOrder.OrderId = Convert.ToInt64(dtData.Rows[i]["OrderId"].ToString());
        //                oOrder.OrderDate = dtData.Rows[i]["OrderDate"].ToString();
        //                oOrder.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
        //                oOrder.AccountName = dtData.Rows[i]["AccountName"].ToString();
        //                oOrder.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
        //                oOrder.CityName = dtData.Rows[i]["CityName"].ToString();
        //                oOrder.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oOrder.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                oOrder.OrderAmount = Convert.ToDecimal(dtData.Rows[i]["OrderAmount"].ToString());
        //                oOrder.OrderStatusId = Convert.ToInt64(dtData.Rows[i]["OrderStatusId"].ToString());
        //                oOrder.OrderStatusName = dtData.Rows[i]["OrderStatusName"].ToString();
        //                oOrder.DistributorAccountMasterId = Convert.ToInt64(dtData.Rows[i]["DistributorAccountMasterId"].ToString());
        //                oOrder.DistributorAccountName = dtData.Rows[i]["DistributorAccountName"].ToString();

        //                oOrder.CompanyMasterId = Convert.ToDecimal(dtData.Rows[i]["CompanyMasterId"].ToString());
        //                oOrder.BranchMasterId = Convert.ToDecimal(dtData.Rows[i]["BranchMasterId"].ToString());
        //                oOrder.DivisionMasterId = Convert.ToDecimal(dtData.Rows[i]["DivisionMasterId"].ToString());
        //                oOrder.ModeOfCommunication = Convert.ToInt32(dtData.Rows[i]["ModeOfCommunication"].ToString());
        //                oOrder.FilePath2 = dtData.Rows[i]["FilePath2"].ToString();
        //                oOrder.FilePath3 = dtData.Rows[i]["FilePath3"].ToString();
        //                oOrder.FilePath4 = dtData.Rows[i]["FilePath4"].ToString();

        //                myOrderList.Add(oOrder);


        //            }
        //        }

        //    }
        //    return myOrderList;
        //}

        [HttpPost]
        [Route("api/Order/GetOrderDetails")]
        public List<Order> GetOrderDetails([FromBody] OrderListDetails ordergetlistget)
        {
            if (ordergetlistget == null)
            {
                ordergetlistget = new OrderListDetails();
            }
            ordergetlistget.ParameterString ??= string.Empty;
            List<Order> myOrderList = new List<Order>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(ordergetlistget);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Order/GetOrderDetails");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllOrder.GetOrderDetails(ordergetlistget);
                var list = (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                    ? (result.Data as List<Order>) ?? new List<Order>()
                    : new List<Order>();

                var connStr = GetClaimsValue(SessionValue.connectionString.ToString());
                var udfData = new FieldForceWeb.BLL.ControlSettingMaster.BLLControlSettingMaster()
                    .GetHeaderUdf("Order", "OrderId", ordergetlistget.OrderId, connStr);
                if (udfData != null && udfData.Count > 0)
                {
                    if (list.Count == 0)
                    {
                        list.Add(new Order { OrderId = ordergetlistget.OrderId, UdfData = udfData });
                    }
                    else
                    {
                        list[0].UdfData = udfData;
                    }
                }
                return list;
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Order>());
        }
        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[2];
        //    array[0] = "spOrder_Get";
        //    array[1] = "@pOrderId~" + order.OrderId;

        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Order oOrder = new Order();
        //                oOrder.OrderId = Convert.ToInt64(dtData.Rows[i]["OrderId"].ToString());
        //                oOrder.OrderDate = dtData.Rows[i]["OrderDate"].ToString();
        //                oOrder.AccountMasterId = Convert.ToInt64(dtData.Rows[i]["AccountMasterId"].ToString());
        //                oOrder.AccountName = dtData.Rows[i]["AccountName"].ToString();
        //                oOrder.ContactPersonName = dtData.Rows[i]["ContactPersonName"].ToString();
        //                oOrder.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
        //                oOrder.CityName = dtData.Rows[i]["CityName"].ToString();
        //                oOrder.CategoryMasterId = Convert.ToInt64(dtData.Rows[i]["CategoryMasterId"].ToString());
        //                oOrder.CategoryName = dtData.Rows[i]["CategoryName"].ToString();
        //                oOrder.OrderMode = Convert.ToInt64(dtData.Rows[i]["OrderMode"].ToString());
        //                oOrder.OrderModeName = dtData.Rows[i]["OrderModeName"].ToString();
        //                oOrder.OrderAmount = Convert.ToDecimal(dtData.Rows[i]["OrderAmount"].ToString());
        //                oOrder.Remarks = dtData.Rows[i]["Remarks"].ToString();
        //                oOrder.FilePath = dtData.Rows[i]["FilePath"].ToString();
        //                oOrder.OrderStatusId = Convert.ToInt64(dtData.Rows[i]["OrderStatusId"].ToString());
        //                oOrder.OrderStatusName = dtData.Rows[i]["OrderStatusName"].ToString();
        //                oOrder.DistributorAccountMasterId = Convert.ToInt64(dtData.Rows[i]["DistributorAccountMasterId"].ToString());
        //                oOrder.DistributorAccountName = dtData.Rows[i]["DistributorAccountName"].ToString();
        //                oOrder.CompanyMasterId = Convert.ToDecimal(dtData.Rows[i]["CompanyMasterId"].ToString());
        //                oOrder.BranchMasterId = Convert.ToDecimal(dtData.Rows[i]["BranchMasterId"].ToString());
        //                oOrder.DivisionMasterId = Convert.ToDecimal(dtData.Rows[i]["DivisionMasterId"].ToString());
        //                oOrder.ModeOfCommunication = Convert.ToInt32(dtData.Rows[i]["ModeOfCommunication"].ToString());
        //                oOrder.FilePath2 = dtData.Rows[i]["FilePath2"].ToString();
        //                oOrder.FilePath3 = dtData.Rows[i]["FilePath3"].ToString();
        //                oOrder.FilePath4 = dtData.Rows[i]["FilePath4"].ToString();

        //                List<OrderDetails> myOrderDetailsList = new List<OrderDetails>();

        //                DataAccess daDtl = new DataAccess();
        //                DataTable dtDataDtl = new DataTable();

        //                string[] arrayDtl = new string[2];
        //                arrayDtl[0] = "spOrderDetails_Get";
        //                arrayDtl[1] = "@pOrderId~" + oOrder.OrderId;

        //                DataTable dtDataDetails = new DataTable();
        //                dtDataDetails = daDtl.getListAllData(arrayDtl);

        //                if (dtDataDetails != null)
        //                {
        //                    if (dtDataDetails.Rows.Count > 0)
        //                    {
        //                        for (int row = 0; row < dtDataDetails.Rows.Count; row++)
        //                        {
        //                            OrderDetails oOrderDetails = new OrderDetails();
        //                            oOrderDetails.OrderDetailsId = Convert.ToInt64(dtDataDetails.Rows[row]["OrderDetailsId"].ToString());
        //                            oOrderDetails.OrderId = Convert.ToInt64(dtDataDetails.Rows[row]["OrderId"].ToString());
        //                            oOrderDetails.ProductId = Convert.ToInt64(dtDataDetails.Rows[row]["ProductId"].ToString());
        //                            oOrderDetails.ProductName = dtDataDetails.Rows[row]["ProductName"].ToString();
        //                            oOrderDetails.Unit = dtDataDetails.Rows[row]["Unit"].ToString();
        //                            oOrderDetails.Quantity = Convert.ToDecimal(dtDataDetails.Rows[row]["Quantity"].ToString());
        //                            oOrderDetails.Rate = Convert.ToDecimal(dtDataDetails.Rows[row]["Rate"].ToString());
        //                            oOrderDetails.Amount = Convert.ToDecimal(dtDataDetails.Rows[row]["Amount"].ToString());
        //                            oOrderDetails.VisitStatus = Convert.ToInt32(dtDataDetails.Rows[i]["VisitStatus"].ToString());

        //                            myOrderDetailsList.Add(oOrderDetails);
        //                        }
        //                    }

        //                }
        //                oOrder.OrderDetails = myOrderDetailsList;
        //                myOrderList.Add(oOrder);


        //            }
        //        }

        //    }
        //    return myOrderList;
        //}

        [HttpPost]
        [Route("api/Order/OrderInsertUpdate")]
        public Order OrderInsertUpdate([FromBody] Order order)
        {
            if (order == null)
            {
                order = new Order();
                order.ReturnMessage = "Internal Error - Mismatched Payload type";
                order.Success = false;
                return order;
            }
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(order);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Order/OrderInsertUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {               
                order.OrderDate = order.OrderDate.ToDateConvertYYYYMMDD();
                order.ExpectedDispatchDate = order.ExpectedDispatchDate.ToDateConvertYYYYMMDD();               

                StatusCode result = bllOrder.OrderInsertUpdate(order);
                if (result != null && result.Data != null)
                {
                    var saved = result.Data as Order;
                    if (saved != null && saved.OrderId > 0 && !string.IsNullOrWhiteSpace(order.UdfColumns))
                    {
                        new FieldForceWeb.BLL.ControlSettingMaster.BLLControlSettingMaster().SaveHeaderUdf(
                            new FieldForceWeb.Model.ControlSettingMaster.HeaderUdfSaveRequest
                            {
                                TableName = "Order",
                                KeyColumnName = "OrderId",
                                KeyId = saved.OrderId,
                                UdfColumns = order.UdfColumns,
                                UdfValues = order.UdfValues ?? string.Empty,
                                UdfUpdateValues = order.UdfUpdateValues ?? string.Empty,
                                UserId = order.UserId > 0 ? order.UserId : 1
                            },
                            GetClaimsValue(SessionValue.connectionString.ToString()));
                    }
                    return saved;
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return order;
        }

        //    long crntOrderID = 0;
        //    long.TryParse(order.OrderId.ToString(), out crntOrderID);

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[19];
        //    array[0] = "spOrder_InsertUpdate";
        //    array[1] = "@pOrderId~" + order.OrderId;
        //    array[2] = "@pOrderDate~" + order.OrderDate;
        //    array[3] = "@pOrderMode~" + order.OrderMode;
        //    array[4] = "@pCategoryMasterId~" + order.CategoryMasterId;
        //    array[5] = "@pAccountMasterId~" + order.AccountMasterId;
        //    array[6] = "@pContactPersonName~" + order.ContactPersonName;
        //    array[7] = "@pDistributorAccountMasterId~" + order.DistributorAccountMasterId;
        //    array[8] = "@pRemarks~" + order.Remarks;
        //    array[9] = "@pFilePath~" + orderFilePath;
        //    array[10] = "@pStatusId~" + order.OrderStatusId;
        //    array[11] = "@pUserId~" + order.UserId;
        //    array[12] = "@pCompanyMasterId~" + order.CompanyMasterId;
        //    array[13] = "@pBranchMasterId~" + order.BranchMasterId;
        //    array[14] = "@pDivisionMasterId~" + order.DivisionMasterId;
        //    array[15] = "@pModeOfCommunication~" + order.ModeOfCommunication;
        //    array[16] = "@pFilePath2~" + orderFilePath2;
        //    array[17] = "@pFilePath3~" + orderFilePath3;
        //    array[18] = "@pFilePath4~" + orderFilePath4;

        //    string orderResult = "";
        //    if (crntOrderID == 0)
        //    {
        //        orderResult = da.ExcNonQuery(ref array, true);
        //    }
        //    else
        //    {
        //        orderResult = da.ExcNonQuery(ref array, false);
        //    }

        //    if (orderResult.Length > 0 && orderResult.Contains("S :"))
        //    {
        //        if (crntOrderID == 0)
        //        {
        //            order.OrderId = Convert.ToInt64(array[1]);
        //        }

        //        if (order.OrderDetails != null && order.OrderDetails.Count > 0)
        //        {
        //            foreach (var orderDetails in order.OrderDetails)
        //            {
        //                string[] detailsParams = new string[9];
        //                detailsParams[0] = "spOrderDetails_InsertUpdate";
        //                detailsParams[1] = "@pOrderDetailsId~" + orderDetails.OrderDetailsId;
        //                detailsParams[2] = "@pOrderId~" + order.OrderId;
        //                detailsParams[3] = "@pProductId~" + orderDetails.ProductId;
        //                detailsParams[4] = "@pQuantity~" + orderDetails.Quantity;
        //                detailsParams[5] = "@pRate~" + orderDetails.Rate;
        //                detailsParams[6] = "@pAmount~" + orderDetails.Amount;
        //                detailsParams[7] = "@pUserId~" + orderDetails.UserId;
        //                detailsParams[8] = "@pVisitStatus~" + orderDetails.VisitStatus;


        //                string detailsResult = da.ExcNonQuery(ref detailsParams, false);

        //                if (detailsResult.Length > 0 && !detailsResult.Contains("S :"))
        //                {
        //                    order.Success = false;
        //                    order.ReturnMessage = "Order details update failed: " + detailsResult;
        //                    return order;
        //                }
        //            }
        //        }
        //        order.Success = true;
        //        order.ReturnMessage = "Order Add/Update Succesfully.";
        //        order.FilePath = "";
        //    }
        //    else
        //    {
        //        order.Success = false;
        //        order.ReturnMessage = orderResult.ToString();
        //        order.FilePath = "";
        //    }
        //    return order;
        //}

        //[HttpPost]
        //[Route("api/Order/OrderDetailsInsertUpdate")]
        //public OrderDetails OrderDetailsInsertUpdate([FromBody] OrderDetails orderDetails)
        //{
        //    DataAccess da = new DataAccess();
        //    string[] array = new string[8];
        //    array[0] = "spOrderDetails_InsertUpdate";
        //    array[1] = "@pOrderDetailsId~" + orderDetails.OrderDetailsId;
        //    array[2] = "@pOrderId~" + orderDetails.OrderId;
        //    array[3] = "@pProductId~" + orderDetails.ProductId;
        //    array[4] = "@pQuantity~" + orderDetails.Quantity;
        //    array[5] = "@pRate~" + orderDetails.Rate;
        //    array[6] = "@pAmount~" + orderDetails.Amount;
        //    array[7] = "@pUserId~" + orderDetails.UserId;


        //    string result = da.ExcNonQuery(ref array, true);

        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            orderDetails.OrderDetailsId = Convert.ToInt64(array[1]);
        //            orderDetails.Success = true;
        //            orderDetails.ReturnMessage = "Order Details Add/Update Succesfully.";
        //        }
        //        else
        //        {
        //            orderDetails.Success = false;
        //            orderDetails.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return orderDetails;
        //}


        [HttpPost]
        [Route("api/Order/OrderDelete")]
        public OrderListDelete OrderDelete([FromBody] OrderListDelete orderlistdelete)
        {
            if (orderlistdelete == null)
            {
                orderlistdelete = new OrderListDelete();
            }
            Order myOrderList = new Order();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(orderlistdelete);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Order/OrderDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllOrder.OrderDelete(orderlistdelete);
                if (result != null && result.Data != null)
                {
                    return (result.Data as OrderListDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return orderlistdelete;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[4];
        //    array[0] = "spOrder_Delete";
        //    array[1] = "@pOrderId~" + order.OrderId;
        //    array[2] = "@pUserId~" + order.UserId;
        //    array[3] = "@pRemarks~" + order.Remarks;
        //    string result = da.ExcNonQuery(ref array, false);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            order.Success = true;
        //            order.ReturnMessage = "Order Deleted Succesfully.";
        //        }
        //        else
        //        {
        //            order.Success = false;
        //            order.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return order;
        //}

        [HttpPost]
        [Route("api/Order/OrderDetailsDelete")]
        public OrderDetailsDelete OrderDetailsDelete([FromBody] OrderDetailsDelete orderdetailsdelete)
        {
            if (orderdetailsdelete == null)
            {
                orderdetailsdelete = new OrderDetailsDelete();
            }
            Order myOrderList = new Order();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(orderdetailsdelete);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/OrderDetails/OrderDetailsDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllOrder.OrderDetailsDelete(orderdetailsdelete);
                if (result != null && result.Data != null)
                {
                    return (result.Data as OrderDetailsDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return orderdetailsdelete;
        }

        //    DataAccess da = new DataAccess();
        //    string[] array = new string[3];
        //    array[0] = "spOrderDetails_Delete";
        //    array[1] = "@pOrderDetailsId~" + orderDetails.OrderDetailsId;
        //    array[2] = "@pUserId~" + orderDetails.UserId;
        //    string result = da.ExcNonQuery(ref array, false);
        //    if (result.Length > 0)
        //    {
        //        if (result.Contains("S :"))
        //        {
        //            orderDetails.Success = true;
        //            orderDetails.ReturnMessage = "Order Details Deleted Succesfully.";
        //        }
        //        else
        //        {
        //            orderDetails.Success = false;
        //            orderDetails.ReturnMessage = result.ToString();
        //        }
        //    }
        //    return orderDetails;
        //}

        [HttpPost]
        [Route("api/Order/GetProductGroupList")]
        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductGroupList([FromBody] ProductGroupList product)
        {
            if (product == null)
            {
                product = new ProductGroupList();
            }
            List<FieldForceWeb.Model.ASPAPIController.Product> myProductGroupList = new List<FieldForceWeb.Model.ASPAPIController.Product>();
            
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(product);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Order/GetProductGroupList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                var result = bllOrder.GetProductGroupList(product);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<FieldForceWeb.Model.ASPAPIController.Product>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<FieldForceWeb.Model.ASPAPIController.Product>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[2];
        //    array[0] = "spProductGroupList_Get";
        //    array[1] = "@pProductGroupId~" + product.ProductGroupId;


        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Product oProductGroupList = new Product();
        //                oProductGroupList.ProductGroupId = Convert.ToInt64(dtData.Rows[i]["ProductGroupId"].ToString());
        //                oProductGroupList.ProductGroupName = dtData.Rows[i]["ProductGroupName"].ToString();

        //                myProductGroupList.Add(oProductGroupList);
        //            }
        //        }

        //    }
        //    return myProductGroupList;
        //}


        [HttpPost]
        [Route("api/Order/GetProductList")]
        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductList([FromBody] ProductList product)
        {
            if (product == null)
            {
                product = new ProductList();
            }
            List<FieldForceWeb.Model.ASPAPIController.Product> myProductList = new List<FieldForceWeb.Model.ASPAPIController.Product>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(product);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Order/GetProductList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                var result = bllOrder.GetProductList(product);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<FieldForceWeb.Model.ASPAPIController.Product>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<FieldForceWeb.Model.ASPAPIController.Product>());
        }

        [HttpPost]
        [Route("api/Order/GetProductListPageNoWise")]
        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductListPageNoWise([FromBody] ProductList product)
        {
            if (product == null)
            {
                product = new ProductList();
            }
            List<FieldForceWeb.Model.ASPAPIController.Product> myProductList = new List<FieldForceWeb.Model.ASPAPIController.Product>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(product);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Order/GetProductListPageNoWise");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                var result = bllOrder.GetProductListPageNoWise(product);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<FieldForceWeb.Model.ASPAPIController.Product>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<FieldForceWeb.Model.ASPAPIController.Product>());
        }

        //    DataAccess da = new DataAccess();
        //    DataTable dtData = new DataTable();

        //    string[] array = new string[3];
        //    array[0] = "spProductList_Get";
        //    array[1] = "@pProductId~" + product.ProductId;
        //    array[2] = "@pParameterString~" + product.ParameterString;


        //    dtData = da.getListAllData(array);

        //    if (dtData != null)
        //    {
        //        if (dtData.Rows.Count > 0)
        //        {
        //            for (int i = 0; i < dtData.Rows.Count; i++)
        //            {
        //                Product oProductList = new Product();
        //                oProductList.ProductId = Convert.ToInt64(dtData.Rows[i]["ProductId"].ToString());
        //                oProductList.ProductName = dtData.Rows[i]["ProductName"].ToString();
        //                oProductList.Unit = dtData.Rows[i]["Unit"].ToString();
        //                oProductList.AltUnit = dtData.Rows[i]["AltUnit"].ToString();
        //                oProductList.ConversionFactor = float.Parse(dtData.Rows[i]["ConversionFactor"].ToString());
        //                oProductList.MRP = float.Parse(dtData.Rows[i]["MRP"].ToString());
        //                oProductList.SalesPrice = float.Parse(dtData.Rows[i]["SalesPrice"].ToString());
        //                oProductList.SalesPrice1 = float.Parse(dtData.Rows[i]["SalesPrice1"].ToString());
        //                oProductList.SalesPrice2 = float.Parse(dtData.Rows[i]["SalesPrice2"].ToString());

        //                myProductList.Add(oProductList);
        //            }
        //        }

        //    }
        //    return myProductList;
        //}

        #endregion
    }
}
