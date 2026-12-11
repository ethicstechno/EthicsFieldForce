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
    public class BLLControlMode
    {
        #region Private Member
        IRP_ControlMode oRP_ControlMode;
        #endregion

        #region Constructor
        public BLLControlMode()
        {
            oRP_ControlMode = new RP_ControlMode();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var ControlModes = oRP_ControlMode.GetById(uniqueId, connectionString);
                if (ControlModes != null
                    && ControlModes.ControlModeID > 0)
                {
                    statusCode.Data = ControlModes;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "ControlMode not found.";
                    statusCode.Message = "ControlMode not found.";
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
                //    parameterString = string.Format("CM.ControlModeName  like '%{0}%'", parameterString);
                //}
                var dtControlMode = oRP_ControlMode.Search(parameterString, connectionString, sourceFormId);
                if (dtControlMode != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtControlMode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "ControlMode details not found.";
                    statusCode.Message = "ControlMode details not found.";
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
        public StatusCode ControlModeInsertUpdate(ControlModeInsertUpdate controlMode, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_ControlMode = new RP_ControlMode(context);
                long effectiveSourceFormId = controlMode.SourceFormId > 0 ? controlMode.SourceFormId : 9;
                var dtControlMode = oRP_ControlMode.Search("", connectionString, effectiveSourceFormId);
                int count = 0;
                if (dtControlMode != null)
                {                    
                    count = dtControlMode.Where(x => x.ControlModeName.ToUpper().Trim() == controlMode.ControlModeName.ToUpper().Trim()                                                          
                                                     && x.ControlModeID != controlMode.ControlModeID).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The ControlMode Master is already exist.";
                        statusCode.Message = "The ControlMode Master is already exist.";
                        return statusCode;
                    }
                }
               
                controlMode.ControlModeID = oRP_ControlMode.ControlModeInsertUpdate(controlMode, entryUserMasterId, entryVersion, connectionString);                
                statusCode.Data = controlMode.ControlModeID;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "ControlMode save successfully";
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
                short returnValue = oRP_ControlMode.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "ControlMode deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This ControlMode does not exist so you can not delete this record.";
                    statusCode.Message = "This ControlMode does not exist so you can not delete this record.";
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
