using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Transaction;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_Order
    {
        public List<Order> GetOrderList(OrderListGet ordergetlistget, string connectionString);
        public List<Order> GetOrderDetails(OrderListDetails ordergetlistget, string connectionString);
        public List<OrderDetails> GetOrderDetailsByIdWise(OrderListDetails ordergetlistget, string connectionString);
        public List<DealerOrderDetails> GetOrderDetailsByIdWiseSession(DealerOrderDetails ordergetlistget, string connectionString);
        public long OrderInsertUpdate(Order Order, string connectionString);
        public long OrderDetailsInsertUpdate(OrderDetails OrderDetails, string connectionString, SqlDbConnection context);
        public long OrderDelete(OrderListDelete orderlistdelete, string connectionString);
        public long OrderDetailsDelete(OrderDetailsDelete orderdetailsdelete, string connectionString);
        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductGroupList(ProductGroupList product, string connectionString);
        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductList(ProductList product, string connectionString);
        public List<FieldForceWeb.Model.ASPAPIController.Product> GetProductListPageNoWise(ProductList product, string connectionString);
        public OrderStatusTimeLine GetOrderStatusTimeLine(long orderId, string connectionString);
    }
}
