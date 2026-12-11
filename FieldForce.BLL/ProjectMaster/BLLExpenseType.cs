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
    public class BLLExpenseType
    {
        #region Private Member
        IRP_ExpenseType oRP_ExpenseType;
        #endregion

        #region Constructor
        public BLLExpenseType()
        {
            oRP_ExpenseType = new RP_ExpenseType();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var ExpenseTypes = oRP_ExpenseType.GetById(uniqueId, connectionString);
                if (ExpenseTypes != null
                    && ExpenseTypes.ExpenseTypeID > 0)
                {
                    statusCode.Data = ExpenseTypes;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "ExpenseType not found.";
                    statusCode.Message = "ExpenseType not found.";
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
                //    parameterString = string.Format("CM.ExpenseTypeName  like '%{0}%'", parameterString);
                //}
                var dtExpenseType = oRP_ExpenseType.Search(parameterString, connectionString, sourceFormId);
                if (dtExpenseType != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtExpenseType;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "ExpenseType details not found.";
                    statusCode.Message = "ExpenseType details not found.";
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
        public StatusCode ExpenseTypeInsertUpdate(ExpenseTypeInsertUpdate expenseType, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_ExpenseType = new RP_ExpenseType(context);
                long effectiveSourceFormId = expenseType.SourceFormId > 0 ? expenseType.SourceFormId : 10;
                var dtExpenseType = oRP_ExpenseType.Search("", connectionString, effectiveSourceFormId);
                int count = 0;
                if (dtExpenseType != null)
                {                    
                    count = dtExpenseType.Where(x => x.ExpenseTypeName.ToUpper().Trim() == expenseType.ExpenseTypeName.ToUpper().Trim()     
                                                    && x.VehicleTypeID == expenseType.VehicleTypeID
                                                    && x.ControlModeID == expenseType.ControlModeID
                                                     && x.ExpenseTypeID != expenseType.ExpenseTypeID).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The ExpenseType Master is already exist.";
                        statusCode.Message = "The ExpenseType Master is already exist.";
                        return statusCode;
                    }
                }
               
                expenseType.ExpenseTypeID = oRP_ExpenseType.ExpenseTypeInsertUpdate(expenseType, entryUserMasterId, entryVersion, connectionString);                
                statusCode.Data = expenseType.ExpenseTypeID;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "ExpenseType save successfully";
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
                short returnValue = oRP_ExpenseType.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "ExpenseType deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This ExpenseType does not exist so you can not delete this record.";
                    statusCode.Message = "This ExpenseType does not exist so you can not delete this record.";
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
