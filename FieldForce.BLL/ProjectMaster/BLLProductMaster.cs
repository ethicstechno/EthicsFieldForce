using FieldForceWeb.Helper;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository.ServiceContracts.ProjectMaster;
using FieldForceWeb.Repository.Services.ProjectMaster;
using FieldForceWeb.Repository;
using System.Net;
using FieldForceWeb.Model.Common;

namespace FieldForceWeb.BLL.ProjectMaster
{
    public class BLLProductMaster
    {
        #region Private Member
        IRP_ProductMaster oRP_ProductMaster;
        #endregion

        #region Constructor
        public BLLProductMaster()
        {
            oRP_ProductMaster = new RP_ProductMaster();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var ProductMaster = oRP_ProductMaster.GetById(uniqueId, connectionString);
                if (ProductMaster != null
                    && ProductMaster.ProductId > 0)
                {
                    statusCode.Data = ProductMaster;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "Product Master not found.";
                    statusCode.Message = "Product Master not found.";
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
        public StatusCode Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var dtProductMaster = oRP_ProductMaster.Search(parameterString, connectionString, sourceFormId);
                if (dtProductMaster != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtProductMaster;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "Product Master details not found.";
                    statusCode.Message = "Product Master details not found.";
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
        public StatusCode ProductInsertUpdate(ProductMaster ProductMaster, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();

            try
            {
                oRP_ProductMaster = new RP_ProductMaster(context);

                long effectiveSourceFormId = ProductMaster.SourceFormId > 0 ? ProductMaster.SourceFormId : 233;
                var dtProductMaster = oRP_ProductMaster.Search("", connectionString, effectiveSourceFormId);
                int count = 0;
                if (dtProductMaster != null)
                {
                    count = dtProductMaster.Where(x => x.ProductName.ToUpper().Trim() == ProductMaster.ProductName.ToUpper().Trim()
                                                      && x.ProductId != ProductMaster.ProductId).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error
                        {
                            Code = "DEL001",
                            Message = "The Product Master already exists."
                        };
                        statusCode.Message = "The Product Master already exists.";
                        return statusCode;
                    }
                }

                #region Handle Image File (base64 or existing path)
                if (!string.IsNullOrEmpty(ProductMaster.ImgFilePath))
                {
                    if (ProductMaster.ImgFilePath.StartsWith("data:"))
                    {
                        ProductMaster.ImgFilePath = SaveProductFileFromBase64(ProductMaster.ImgFilePath);
                    }
                    else
                    {
                        if (ProductMaster.ImgFilePath.Contains("ProductImage"))
                        {
                            ProductMaster.ImgFilePath = ProductMaster.ImgFilePath
                                .Replace(Helpers.BaseAPIPathURL + "/", "")
                                .TrimStart('/');
                        }
                    }
                }
                if (!string.IsNullOrEmpty(ProductMaster.CatalogueFilePath))
                {
                    if (ProductMaster.CatalogueFilePath.StartsWith("data:"))
                    {
                        ProductMaster.CatalogueFilePath = SaveProductFileFromBase64(ProductMaster.CatalogueFilePath);
                    }
                    else
                    {
                        if (ProductMaster.CatalogueFilePath.Contains("ProductImage"))
                        {
                            ProductMaster.CatalogueFilePath = ProductMaster.CatalogueFilePath
								.Replace(Helpers.BaseAPIPathURL + "/", "")
                                .TrimStart('/');
                        }
                    }
                }
                #endregion

                ProductMaster.ProductId = oRP_ProductMaster.ProductInsertUpdate(ProductMaster, entryUserMasterId, entryVersion, connectionString);

                statusCode.Data = ProductMaster.ProductId;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Product saved successfully.";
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
                short returnValue = oRP_ProductMaster.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Product Master deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This Product Master does not exist so you can not delete this record.";
                    statusCode.Message = "This ProductMaster does not exist so you can not delete this record.";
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
        public StatusCode ProductGroupList(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var productGroups = oRP_ProductMaster.ProductGroupList(uniqueId, connectionString);
                if (productGroups != null && productGroups.Any())
                {
                    statusCode.Data = productGroups;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "Product Group not found.";
                    statusCode.Message = "Product Group not found.";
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
        private string SaveProductFileFromBase64(string base64DataUrl)
        {
            try
            {
                string extension = ".dat";
                if (base64DataUrl.Contains("image/jpeg")) extension = ".jpeg";
                else if (base64DataUrl.Contains("image/png")) extension = ".png";
                else if (base64DataUrl.Contains("image/gif")) extension = ".gif";

                string fileName = $"{Guid.NewGuid()}{extension}";

                if (!Directory.Exists(Helpers.ProductImage))
                    Directory.CreateDirectory(Helpers.ProductImage);

                string absolutePath = Path.Combine(Helpers.ProductImage, fileName);
                var base64 = base64DataUrl.Substring(base64DataUrl.IndexOf(',') + 1);
                File.WriteAllBytes(absolutePath, Convert.FromBase64String(base64));

                var wwwrootIndex = absolutePath.IndexOf("wwwroot");
                if (wwwrootIndex >= 0)
                {
                    string relativePath = absolutePath.Substring(wwwrootIndex + "wwwroot".Length).Replace("\\", "/");
                    if (!relativePath.StartsWith("/"))
                        relativePath = "/" + relativePath;
                    return relativePath; 
                }
                return "/ProductImage/" + fileName;
            }
            catch
            {
                throw;
            }
        }

        #endregion
    }
}
