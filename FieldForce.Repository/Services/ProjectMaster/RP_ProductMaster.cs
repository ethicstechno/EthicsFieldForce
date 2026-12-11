using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository.ServiceContracts.ProjectMaster;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ProjectMaster
{
    public class RP_ProductMaster : IRP_ProductMaster
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_ProductMaster()
        {
            context = new SqlDbConnection();
        }
        public RP_ProductMaster(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<ProductMaster> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtProductMasterSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProduct_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductId", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtProductMasterSearch, parameter);
                return dtProductMasterSearch.ConvertToList<ProductMaster>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public ProductMaster GetById(decimal productMasterId, string connectionString)
        {
            try
            {
                DataTable dtproductMaster = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProduct_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductId", productMasterId);
                parameter.AddParam("@pIsActive", -1);
                context.FillDataTable(connectionString, dtproductMaster, parameter);
                return dtproductMaster.ConvertToModel<ProductMaster>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal ProductInsertUpdate(ProductMaster productMaster, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProduct_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductId", productMaster.ProductId, DbType.Decimal);
                parameter.AddParam("@pProductName", productMaster.ProductName);
                parameter.AddParam("@pProductGroupId", productMaster.ProductGroupId, DbType.Decimal);
                parameter.AddParam("@pUnit", productMaster.Unit);
                parameter.AddParam("@pAltUnit", productMaster.AltUnit);
                parameter.AddParam("@pConversionFactor", productMaster.ConversionFactor, DbType.Decimal);
                parameter.AddParam("@pMRP", productMaster.MRP, DbType.Decimal);
                parameter.AddParam("@pSalesPrice1", productMaster.SalesPrice1, DbType.Decimal);
                parameter.AddParam("@pSalesPrice2", productMaster.SalesPrice2, DbType.Decimal);
                parameter.AddParam("@pImgFile", productMaster.ImgFilePath);
                parameter.AddParam("@pIsActive", productMaster.IsActive);
                parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
				parameter.AddParam("@pCatalogueFilePath", productMaster.CatalogueFilePath);
				parameter.AddParam("@pSourceFormId", productMaster.SourceFormId > 0 ? productMaster.SourceFormId : 233, DbType.Int64);
				parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    productMaster.ProductId = Convert.ToInt64(arrayList[0]);
                }
                return productMaster.ProductId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal productMasterId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spProduct_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductId", productMasterId, DbType.Decimal);
                parameter.AddParam("@pDeleteBy", entryUserMasterId, DbType.Decimal);               
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                context.CommitTransaction();
                return returnValue;
            }
            catch (Exception)
            {
                context.RollbackTransaction();
                throw;
            }
        }
        public List<ProductGroupMaster> ProductGroupList(decimal ProductGroupId, string connectionString)
        {
            try
            {
                DataTable dtproductGroupMaster = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductGroupList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductGroupId", ProductGroupId);
                context.FillDataTable(connectionString, dtproductGroupMaster, parameter);
                return dtproductGroupMaster.ConvertToList<ProductGroupMaster>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        #endregion
    }
}
