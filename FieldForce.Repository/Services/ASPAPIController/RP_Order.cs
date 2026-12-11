using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Transaction;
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
    public class RP_Order : IRP_Order
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Order()
        {
            context = new SqlDbConnection();
        }

        public RP_Order(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method
        public List<Order> GetOrderList(OrderListGet ordergetlistget, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrderList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderId", ordergetlistget.OrderId);
                parameter.AddParam("@pUserId", ordergetlistget.UserId);
                parameter.AddParam("@pParameterString", ordergetlistget.ParameterString);
                parameter.AddParam("@pAccountMasterId", ordergetlistget.AccountMasterId);
                parameter.AddParam("@pStartDate", ordergetlistget.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", ordergetlistget.ToDate.ToDateYYYYMMDD());
                parameter.AddParam("@pOrderStatus", ordergetlistget.OrderStatus);
                parameter.AddParam("@pIsFromApproval", (ordergetlistget.IsFromApproval == null ? 0 : ordergetlistget.IsFromApproval));
                parameter.AddParam("@pSourceFormId", ordergetlistget.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<Order>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Order>();
        }
        public List<Order> GetOrderDetails(OrderListDetails ordergetlistget, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrder_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderId", ordergetlistget.OrderId);
                parameter.AddParam("@pUserId", ordergetlistget.UserId);
                parameter.AddParam("@pParameterString", ordergetlistget.ParameterString);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<Order>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Order>();
        }

        public List<OrderDetails> GetOrderDetailsByIdWise(OrderListDetails ordergetlistget, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrderDetailsByIdWise_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderId", ordergetlistget.OrderId);
                parameter.AddParam("@pUserId", ordergetlistget.UserId);
                parameter.AddParam("@pParameterString", ordergetlistget.ParameterString);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<OrderDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<OrderDetails>();
        }

        public List<DealerOrderDetails> GetOrderDetailsByIdWiseSession(DealerOrderDetails ordergetlistget, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrderDetailsByIdWise_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderId", ordergetlistget.OrderId);
                parameter.AddParam("@pUserId", 0);
                parameter.AddParam("@pParameterString", "");
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<DealerOrderDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<DealerOrderDetails>();
        }


        public long OrderInsertUpdate(Order Order, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrder_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderId", Order.OrderId);
                parameter.AddParam("@pOrderDate", Order.OrderDate.ToDateYYYYMMDD());
                parameter.AddParam("@pOrderMode", Order.OrderMode);
                parameter.AddParam("@pCategoryMasterId", Order.CategoryMasterId, DbType.Int64);
                parameter.AddParam("@pAccountMasterId", Order.AccountMasterId, DbType.Int64);
                parameter.AddParam("@pContactPersonName", Order.ContactPersonName);
                parameter.AddParam("@pDistributorAccountMasterId", Order.DistributorAccountMasterId);
                parameter.AddParam("@pRemarks", Order.Remarks);
                parameter.AddParam("@pFilePath", Order.FilePath);
                parameter.AddParam("@pStatusId", Order.OrderStatusId, DbType.Int64);
                parameter.AddParam("@pCompanyMasterId", Order.CompanyMasterId, DbType.Int64);
                parameter.AddParam("@pBranchMasterId", Order.BranchMasterId, DbType.Int64);
                parameter.AddParam("@pDivisionMasterId", Order.DivisionMasterId, DbType.Int64);
                parameter.AddParam("@pModeOfCommunication", Order.ModeOfCommunication);
                parameter.AddParam("@pFilePath2", Order.FilePath2);
                parameter.AddParam("@pFilePath3", Order.FilePath3);
                parameter.AddParam("@pFilePath4", Order.FilePath4);
                parameter.AddParam("@pEntrySystem", Order.EntrySystem, DbType.Int16);
                parameter.AddParam("@pDDMCurrencySetupId", Order.DDMCurrencySetupId, DbType.Int64);
                parameter.AddParam("@pDDMTransactionTypeId", Order.DDMTransactionTypeId, DbType.Int64);
                parameter.AddParam("@pConsigneeAccountMasterId", Order.ConsigneeAccountMasterId, DbType.Int64);
                parameter.AddParam("@pShippingAddressId", Order.ShippingAddressId, DbType.Int64);
                parameter.AddParam("@pShippingAddress", Order.ShippingAddress);
                parameter.AddParam("@pDDMFreightTermsId", Order.DDMFreightTermsId, DbType.Int64);
                parameter.AddParam("@pExpectedDispatchDate", Order.ExpectedDispatchDate.ToDateYYYYMMDD());
                parameter.AddParam("@pCreditDays", Order.CreditDays, DbType.Int32);
                parameter.AddParam("@pTermsAndCondition", Order.TermsAndCondition);             
                parameter.AddParam("@pUserId", Order.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", Order.ParameterString);
                parameter.AddParam("@pSourceFormId", Order.SourceFormId > 0 ? Order.SourceFormId : 214, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    Order.OrderId = Convert.ToInt64(arrayList[0]);
                }
                return Order.OrderId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long OrderDetailsInsertUpdate(OrderDetails OrderDetails, string connectionString, SqlDbConnection context)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {                
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrderDetails_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderDetailsId", OrderDetails.OrderDetailsId);
                parameter.AddParam("@pOrderId", OrderDetails.OrderId);
                parameter.AddParam("@pProductId", OrderDetails.ProductId);
                parameter.AddParam("@pQuantity", OrderDetails.Quantity);
                parameter.AddParam("@pPendingQuantity", OrderDetails.PendingQuantity);
                parameter.AddParam("@pRate", OrderDetails.Rate);
                parameter.AddParam("@pAmount", OrderDetails.Amount,DbType.Decimal);
                parameter.AddParam("@pUnit", OrderDetails.Unit);
                parameter.AddParam("@pMRP", OrderDetails.MRP, DbType.Int64);
                parameter.AddParam("@pDiscount", OrderDetails.Discount, DbType.Decimal);
                parameter.AddParam("@pAdditionalDiscount", OrderDetails.AdditionalDiscount, DbType.Decimal);
                parameter.AddParam("@pPriceListDetailsId", OrderDetails.PriceListDetailsId, DbType.Int64);
                parameter.AddParam("@pSchemeDetailsId", OrderDetails.SchemeDetailsId, DbType.Int64);
                parameter.AddParam("@pRemarks", OrderDetails.Remarks);
                parameter.AddParam("@pDiscountAmount", OrderDetails.DiscountAmount, DbType.Decimal);
                parameter.AddParam("@pAltUnit", OrderDetails.AltUnit);
                parameter.AddParam("@pConversionFactor", OrderDetails.ConversionFactor, DbType.Decimal);
                parameter.AddParam("@pAltUnitQuantity", OrderDetails.AltUnitQuantity, DbType.Decimal);
                parameter.AddParam("@pQuantityRoundOffType", OrderDetails.QuantityRoundOffType, DbType.Int16);
                parameter.AddParam("@pPerUnitWeight", OrderDetails.PerUnitWeight, DbType.Decimal);
                parameter.AddParam("@pParameterString", OrderDetails.ParameterString);
                parameter.AddParam("@pUserId", OrderDetails.UserId, DbType.Int64);
                parameter.AddParam("@pVisitStatus", OrderDetails.VisitStatus);
                parameter.AddParam("@pReferenceTableName", OrderDetails.ReferenceTableName);
                parameter.AddParam("@pReferenceDetailsId", OrderDetails.ReferenceDetailsId, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    OrderDetails.OrderDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return OrderDetails.OrderDetailsId;
            }
            catch (Exception e)
            {
				ExceptionLog.WriteErrorLog(e);
				throw;
			}

            return 0;
        }
        public long OrderDelete(OrderListDelete orderlistdelete, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrder_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderId", orderlistdelete.OrderId);
                parameter.AddParam("@pUserId", orderlistdelete.UserId, DbType.Int64);
                parameter.AddParam("@pRemarks", orderlistdelete.Remarks);
                parameter.AddParam("@pParameterString", orderlistdelete.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    orderlistdelete.OrderId = Convert.ToInt64(arrayList[0]);
                }
                return orderlistdelete.OrderId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long OrderDetailsDelete(OrderDetailsDelete orderdetailsdelete, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrderDetails_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderDetailsId", orderdetailsdelete.OrderDetailsId);
                parameter.AddParam("@pUserId", orderdetailsdelete.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", orderdetailsdelete.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    orderdetailsdelete.OrderDetailsId = Convert.ToInt64(arrayList[0]);
                }
                return orderdetailsdelete.OrderDetailsId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductGroupList(ProductGroupList product, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductGroupList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductGroupId", product.ProductGroupId);
                //parameter.AddParam("@pUserId", product.UserId);
                //parameter.AddParam("@pParameterString", product.ParameterString);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<FieldForceWeb.Model.ASPAPIController.Product>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<FieldForceWeb.Model.ASPAPIController.Product>();
        }
        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductList(ProductList product, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductId", product.ProductId);
                //parameter.AddParam("@pUserId", product.UserId);
                parameter.AddParam("@pParameterString", product.ParameterString);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<FieldForceWeb.Model.ASPAPIController.Product>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<FieldForceWeb.Model.ASPAPIController.Product>();
        }

        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductListPageNoWise(ProductList product, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductListPageNoWise_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductId", product.ProductId);
                parameter.AddParam("@pUserId", product.UserId);
                parameter.AddParam("@pParameterString", product.ParameterString);
                parameter.AddParam("@pPageNo", product.PageNo);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<FieldForceWeb.Model.ASPAPIController.Product>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<FieldForceWeb.Model.ASPAPIController.Product>();
        }
        public OrderStatusTimeLine GetOrderStatusTimeLine(long orderId, string connectionString)
        {
            DataTable dtOrderStatusTimeLine = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spOrderStatusTimeLine";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pOrderId", orderId);
                context.FillDataTable(connectionString, dtOrderStatusTimeLine, parameter);
                return dtOrderStatusTimeLine.ConvertToModel<OrderStatusTimeLine>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new OrderStatusTimeLine();
        }
        #endregion
    }
}
