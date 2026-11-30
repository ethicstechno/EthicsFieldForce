using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Repository.ServiceContracts.Product;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Product
{
    public class RP_Product : IRP_Product
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Product()
        {
            context = new SqlDbConnection();
        }

        public RP_Product(SqlDbConnection _context)
        {
            context = _context;
        }

        public DataSet GetComboSearchListGet(FixedPayload productSearchList, string connectionString)
        {
            DataSet dsProductSearchDetails = new DataSet();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductDropdownList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", productSearchList.UserId);
                parameter.AddParam("@pParameterString", productSearchList.ParameterString);
                context.FillDataSet(connectionString, dsProductSearchDetails, parameter);
                return dsProductSearchDetails;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new DataSet();
        }

        public DataTable GetGeneratePdf(string productIds, string connectionString)
        {
            try
            {
                DataTable ds = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spGeneratePdf";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductIds", productIds);
                context.FillDataTable(connectionString, ds, parameter);
                return ds;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }
        }

        #endregion

        public List<FieldForceWeb.Model.ASPAPIController.ProductDetail> GetProductListPageNoWise(ProductListData product, string connectionString)
        {
            DataTable dtOrderDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spGetProductList";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductId", product.ProductId);
                parameter.AddParam("@pUserId", product.UserId);
                parameter.AddParam("@pParameterString", product.ParameterString);
                parameter.AddParam("@pPageNo", product.PageNo);
                parameter.AddParam("@pEntryDateTime ", product.EntryDateTime);
                parameter.AddParam("@pEditDateTime   ", product.EditDateTime);
                context.FillDataTable(connectionString, dtOrderDetails, parameter);
                return dtOrderDetails.ConvertToList<FieldForceWeb.Model.ASPAPIController.ProductDetail>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<FieldForceWeb.Model.ASPAPIController.ProductDetail>();
        }
    }
}
