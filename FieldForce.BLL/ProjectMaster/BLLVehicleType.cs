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
    public class BLLVehicleType
    {
        #region Private Member
        IRP_VehicleType oRP_VehicleType;
        #endregion

        #region Constructor
        public BLLVehicleType()
        {
            oRP_VehicleType = new RP_VehicleType();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var VehicleTypes = oRP_VehicleType.GetById(uniqueId, connectionString);
                if (VehicleTypes != null
                    && VehicleTypes.VehicleTypeID > 0)
                {
                    statusCode.Data = VehicleTypes;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "VehicleType not found.";
                    statusCode.Message = "VehicleType not found.";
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
                //    parameterString = string.Format("CM.VehicleTypeName  like '%{0}%'", parameterString);
                //}
                var dtVehicleType = oRP_VehicleType.Search(parameterString, connectionString, sourceFormId);
                if (dtVehicleType != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtVehicleType;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "VehicleType details not found.";
                    statusCode.Message = "VehicleType details not found.";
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
        public StatusCode VehicleTypeInsertUpdate(VehicleTypeInsertUpdate vehicleType, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_VehicleType = new RP_VehicleType(context);
                long effectiveSourceFormId = vehicleType.SourceFormId > 0 ? vehicleType.SourceFormId : 6;
                var dtVehicleType = oRP_VehicleType.Search("", connectionString, effectiveSourceFormId);
                int count = 0;
                if (dtVehicleType != null)
                {                    
                    count = dtVehicleType.Where(x => x.VehicleTypeName.ToUpper().Trim() == vehicleType.VehicleTypeName.ToUpper().Trim()                                                          
                                                     && x.VehicleTypeID != vehicleType.VehicleTypeID).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The VehicleType Master is already exist.";
                        statusCode.Message = "The VehicleType Master is already exist.";
                        return statusCode;
                    }
                }
               
                vehicleType.VehicleTypeID = oRP_VehicleType.VehicleTypeInsertUpdate(vehicleType, entryUserMasterId, entryVersion, connectionString);                
                statusCode.Data = vehicleType.VehicleTypeID;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "VehicleType save successfully";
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
                short returnValue = oRP_VehicleType.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "VehicleType deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This VehicleType does not exist so you can not delete this record.";
                    statusCode.Message = "This VehicleType does not exist so you can not delete this record.";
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
