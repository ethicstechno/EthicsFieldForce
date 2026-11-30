using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.CatalogueDetails;
using FieldForceWeb.Repository.Services.CatalogueDetails;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.CatalogueDetails
{
    public class BLLCatalogueSearch
    {
        #region Private Variable
        IRP_CatalogueSearch oRP_CatalogueSearch;
        string connectionString = "";
        #endregion

        #region Constructor
        public BLLCatalogueSearch()
        {
            oRP_CatalogueSearch = new RP_CatalogueSearch();
            connectionString = Helpers.ConnectionString;
        }
        #endregion

        #region Public Methods
        public StatusCode CatalogueSearch(string searchCriteria)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var orgList = oRP_CatalogueSearch.CatalogueSearchList(searchCriteria, connectionString);
                if (orgList != null && orgList.Count > 0)
                {
                    statusCode.Data = orgList;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Data found successfully";
                    statusCode.Status_cd = "1";
                    statusCode.CurrentDateTime = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CATLOG404";
                    statusCode.Error.Message = "No data found";
                    statusCode.CurrentDateTime = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        public StatusCode CatalogueListing(int type , long userMasterId , string parameterString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var orgList = oRP_CatalogueSearch.CatalogueListing(type, userMasterId, parameterString, connectionString);
                if (orgList != null && orgList.Count > 0)
                {
                    statusCode.Data = orgList;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Data found successfully";
                    statusCode.Status_cd = "1";
                    statusCode.CurrentDateTime = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CATLOG404";
                    statusCode.Error.Message = "No data found";
                    statusCode.CurrentDateTime = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }
        #endregion
    }
}
