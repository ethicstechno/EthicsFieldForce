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
    public class RP_ProductGroupMaster : IRP_ProductGroupMaster
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_ProductGroupMaster()
        {
            context = new SqlDbConnection();
        }
        public RP_ProductGroupMaster(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<ProductGroupMaster> Search(string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtProductGroupMasterSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductGroup_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductGroupID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtProductGroupMasterSearch, parameter);
                return dtProductGroupMasterSearch.ConvertToList<ProductGroupMaster>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public ProductGroupMaster GetById(decimal ProductGroupMasterId, string connectionString)
        {
            try
            {
                DataTable dtProductGroupMaster = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductGroup_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductGroupID", ProductGroupMasterId);
                parameter.AddParam("@pIsActive", -1);
                context.FillDataTable(connectionString, dtProductGroupMaster, parameter);
                return dtProductGroupMaster.ConvertToModel<ProductGroupMaster>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal ProductGroupInsertUpdate(ProductGroupMaster ProductGroupMaster, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductGroup_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductGroupId", ProductGroupMaster.ProductGroupId, DbType.Decimal);
                parameter.AddParam("@pProductGroupName", ProductGroupMaster.ProductGroupName);
                parameter.AddParam("@pParentProductGroupId", ProductGroupMaster.ParentProductGroupId, DbType.Decimal);
                parameter.AddParam("@pIsActive", ProductGroupMaster.IsActive);
                parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                parameter.AddParam("@pSourceFormId", ProductGroupMaster.SourceFormId > 0 ? ProductGroupMaster.SourceFormId : 234, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    ProductGroupMaster.ProductGroupId = Convert.ToInt64(arrayList[0]);
                }
                return ProductGroupMaster.ProductGroupId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal ProductGroupMasterId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spProductGroup_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pProductGroupID", ProductGroupMasterId, DbType.Decimal);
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
        #endregion
    }
}
