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
    public class BLLCountry
    {
        #region Private Member
        IRP_Country oRP_Country;
        #endregion

        #region Constructor
        public BLLCountry()
        {
            oRP_Country = new RP_Country();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var Countrys = oRP_Country.GetById(uniqueId, connectionString);
                if (Countrys != null
                    && Countrys.CountryID > 0)
                {
                    statusCode.Data = Countrys;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "Country not found.";
                    statusCode.Message = "Country not found.";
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
                //    parameterString = string.Format("CM.CountryName  like '%{0}%'", parameterString);
                //}
                var dtCountry = oRP_Country.Search(parameterString, connectionString, sourceFormId);
                if (dtCountry != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtCountry;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "Country details not found.";
                    statusCode.Message = "Country details not found.";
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
        public StatusCode CountryInsertUpdate(CountryInsertUpdate country, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_Country = new RP_Country(context);
                long effectiveSourceFormId = country.SourceFormId > 0 ? country.SourceFormId : 13;
                var dtCountry = oRP_Country.Search("", connectionString, effectiveSourceFormId);
                int count = 0;
                if (dtCountry != null)
                {                    
                    count = dtCountry.Where(x => x.CountryName.ToUpper().Trim() == country.CountryName.ToUpper().Trim()
                                                     && x.CountryCode == country.CountryCode
                                                     && x.CountryID != country.CountryID).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The Country Master is already exist.";
                        statusCode.Message = "The Country Master is already exist.";
                        return statusCode;
                    }
                }
               
                country.CountryID = oRP_Country.CountryInsertUpdate(country, entryUserMasterId, entryVersion, connectionString);                
                statusCode.Data = country.CountryID;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Country save successfully";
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
                short returnValue = oRP_Country.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Country deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This Country does not exist so you can not delete this record.";
                    statusCode.Message = "This Country does not exist so you can not delete this record.";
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
