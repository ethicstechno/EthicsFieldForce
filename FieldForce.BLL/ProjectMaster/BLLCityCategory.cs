using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.ProjectMaster;
using FieldForceWeb.Repository.Services.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.ProjectMaster
{
    public class BLLCityCategory
    {
        #region Private Member
        IRP_CityCategory oRP_CityCategory;
        #endregion

        #region Constructor
        public BLLCityCategory()
        {
            oRP_CityCategory = new RP_CityCategory();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var CityCategorys = oRP_CityCategory.GetById(uniqueId, connectionString);
                if (CityCategorys != null
                    && CityCategorys.CityCategoryID > 0)
                {
                    statusCode.Data = CityCategorys;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "CityCategory not found.";
                    statusCode.Message = "CityCategory not found.";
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
                //if (!string.IsNullOrEmpty(parameterString))
                //{
                //    parameterString = string.Format("CM.CityCategoryName  like '%{0}%'", parameterString);
                //}
                var dtCityCategory = oRP_CityCategory.Search(parameterString, connectionString, sourceFormId);
                if (dtCityCategory != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtCityCategory;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "CityCategory details not found.";
                    statusCode.Message = "CityCategory details not found.";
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
        public StatusCode CityCategoryInsertUpdate(CityCategoryInsertUpdate cityCategory, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_CityCategory = new RP_CityCategory(context);
                long effectiveSourceFormId = cityCategory.SourceFormId > 0 ? cityCategory.SourceFormId : 17;
                var dtCityCategory = oRP_CityCategory.Search("", connectionString, effectiveSourceFormId);
                int count = 0;
                if (dtCityCategory != null)
                {                    
                    count = dtCityCategory.Where(x => x.CityCategoryName.ToUpper().Trim() == cityCategory.CityCategoryName.ToUpper().Trim()                                                          
                                                     && x.CityCategoryID != cityCategory.CityCategoryID).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The CityCategory Master is already exist.";
                        statusCode.Message = "The CityCategory Master is already exist.";
                        return statusCode;
                    }
                }
               
                cityCategory.CityCategoryID = oRP_CityCategory.CityCategoryInsertUpdate(cityCategory, entryUserMasterId, entryVersion, connectionString);                
                statusCode.Data = cityCategory.CityCategoryID;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "CityCategory save successfully";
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
                short returnValue = oRP_CityCategory.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "CityCategory deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This CityCategory does not exist so you can not delete this record.";
                    statusCode.Message = "This CityCategory does not exist so you can not delete this record.";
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
