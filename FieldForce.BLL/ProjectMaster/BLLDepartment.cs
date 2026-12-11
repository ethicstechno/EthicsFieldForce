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
    public class BLLDepartment
    {
        #region Private Member
        IRP_Department oRP_Department;
        #endregion

        #region Constructor
        public BLLDepartment()
        {
            oRP_Department = new RP_Department();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var Departments = oRP_Department.GetById(uniqueId, connectionString);
                if (Departments != null
                    && Departments.DepartmentID > 0)
                {
                    statusCode.Data = Departments;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Code = (int)HttpStatusCode.OK;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "Department not found.";
                    statusCode.Message = "Department not found.";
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
                //    parameterString = string.Format("CM.DepartmentName  like '%{0}%'", parameterString);
                //}
                var dtDepartment = oRP_Department.Search(parameterString, connectionString, sourceFormId);
                if (dtDepartment != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtDepartment;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "Department details not found.";
                    statusCode.Message = "Department details not found.";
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
        public StatusCode DepartmentInsertUpdate(DepartmentInsertUpdate department, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_Department = new RP_Department(context);
                long effectiveSourceFormId = department.SourceFormId > 0 ? department.SourceFormId : 7;
                var dtDepartment = oRP_Department.Search("", connectionString, effectiveSourceFormId);
                int count = 0;
                if (dtDepartment != null)
                {
                    count = dtDepartment.Where(x => x.DepartmentName.ToUpper().Trim() == department.DepartmentName.ToUpper().Trim()
                                                   && x.DepartmentID != department.DepartmentID).Count();                  
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The Department Master is already exist.";
                        statusCode.Message = "The Department Master is already exist.";
                        return statusCode;
                    }
                }
               
                department.DepartmentID = oRP_Department.DepartmentInsertUpdate(department, entryUserMasterId, entryVersion, connectionString);                
                statusCode.Data = department.DepartmentID;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Department save successfully";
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
                short returnValue = oRP_Department.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Department deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This Department does not exist so you can not delete this record.";
                    statusCode.Message = "This Department does not exist so you can not delete this record.";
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
