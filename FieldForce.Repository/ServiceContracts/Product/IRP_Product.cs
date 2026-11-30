using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Product
{
    public interface IRP_Product
    {
        public List<FieldForceWeb.Model.ASPAPIController.ProductDetail> GetProductListPageNoWise(ProductListData product, string connectionString);

        public DataSet GetComboSearchListGet(FixedPayload productSearchList, string connectionString);

        DataTable GetGeneratePdf(string productIds, string connectionString);
    }
}
