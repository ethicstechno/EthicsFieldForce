using FieldForceWeb.Helper;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository.ServiceContracts.ProjectMaster;
using FieldForceWeb.Repository.Services.ProjectMaster;
using FieldForceWeb.Repository;
using System.Net;
using FieldForceWeb.Model.Common;

namespace FieldForceWeb.BLL.ProjectMaster
{
    public class BLLProductGroupMaster
    {
        #region Private Member
        IRP_ProductGroupMaster oRP_ProductGroupMaster;
        #endregion

        #region Constructor
        public BLLProductGroupMaster()
        {
            oRP_ProductGroupMaster = new RP_ProductGroupMaster();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var ProductGroupMaster = oRP_ProductGroupMaster.GetById(uniqueId, connectionString);
                if (ProductGroupMaster != null
                    && ProductGroupMaster.ProductGroupId > 0)
                {
                    statusCode.Data = ProductGroupMaster;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "ProductGroupMaster not found.";
                    statusCode.Message = "ProductGroupMaster not found.";
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Message = ex.Message;
            }
            return statusCode;
        }
        public StatusCode Search(string connectionString, long sourceFormId = 0)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var dtProductGroupMaster = oRP_ProductGroupMaster.Search(connectionString, sourceFormId);
                if (dtProductGroupMaster != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtProductGroupMaster;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "ProductGroupMaster details not found.";
                    statusCode.Message = "ProductGroupMaster details not found.";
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
        public StatusCode ProductGroupInsertUpdate(ProductGroupMaster ProductGroupMaster, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_ProductGroupMaster = new RP_ProductGroupMaster(context);
                long effectiveSourceFormId = ProductGroupMaster.SourceFormId > 0 ? ProductGroupMaster.SourceFormId : 234;
                var dtProductGroupMaster = oRP_ProductGroupMaster.Search(connectionString, effectiveSourceFormId);
                int count = 0;
                if (dtProductGroupMaster != null)
                {
                    count = dtProductGroupMaster.Where(x => x.ProductGroupName.ToUpper().Trim() == ProductGroupMaster.ProductGroupName.ToUpper().Trim()
                                                        && x.ProductGroupId != ProductGroupMaster.ProductGroupId).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The Product Group  Master is already exist.";
                        statusCode.Message = "The Product Group  Master is already exist.";
                        return statusCode;
                    }
                }

                ProductGroupMaster.ProductGroupId = oRP_ProductGroupMaster.ProductGroupInsertUpdate(ProductGroupMaster, entryUserMasterId, entryVersion, connectionString);
                statusCode.Data = ProductGroupMaster.ProductGroupId;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Product Group Master save successfully";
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
        public StatusCode Delete(decimal uniqueId, decimal entryUserMasterId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            SqlDbConnection context = new SqlDbConnection();
            try
            {
                short returnValue = oRP_ProductGroupMaster.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Product Group Master deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This Product Group Master does not exist so you can not delete this record.";
                    statusCode.Message = "This Product Group Master does not exist so you can not delete this record.";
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
