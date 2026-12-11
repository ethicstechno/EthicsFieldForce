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
    public class BLLUserCategoryGrade
    {
        #region Private Member
        IRP_UserCategoryGrade oRP_EmployeeCategoryGrade;
        #endregion

        #region Constructor
        public BLLUserCategoryGrade()
        {
            oRP_EmployeeCategoryGrade = new RP_UserCategoryGrade();
        }
        #endregion

        #region Public Methods
        public StatusCode GetById(decimal uniqueId, string connectionString)
        {
            //StatusCode statusCode = new StatusCode();
            //try
            //{
            //    var UserCategoryGrades = oRP_EmployeeCategoryGrade.GetById(uniqueId, connectionString);
            //    if (UserCategoryGrades != null) /* && UserCategoryGrades.UserCategoryGradeID > 0*/
            //    {
            //        statusCode.Data = UserCategoryGrades;
            //        statusCode.Message = MessageResources.Success;
            //        statusCode.Code = (int)HttpStatusCode.OK;
            //    }
            //    else
            //    {
            //        statusCode.Code = (int)HttpStatusCode.NotFound;
            //        statusCode.Error = new Error();
            //        statusCode.Error.Code = "CITY404";
            //        statusCode.Error.Message = "UserCategoryGrade not found.";
            //        statusCode.Message = "UserCategoryGrade not found.";
            //    }
            //}
            //catch (Exception ex)
            //{
            //    statusCode.Code = (int)HttpStatusCode.InternalServerError;
            //    statusCode.Error = new Error();
            //    statusCode.Error.GetExceptionError(ex.Message);
            //    ExceptionLog.WriteErrorLog(ex);
            //    statusCode.Message = ex.Message;
            //}
            //return statusCode;
            StatusCode statusCode = new StatusCode();
            UserCategoryGrade userCategoryGrade = new UserCategoryGrade();
            try
            {
                var dataSet = oRP_EmployeeCategoryGrade.GetById(uniqueId, connectionString);
                if (dataSet != null)
                {
                    if (dataSet != null && dataSet.Tables.Count > 0)
                    {
                        if (dataSet.Tables[0].Rows.Count > 0)
                        {
                            userCategoryGrade = dataSet.Tables[0].ConvertToModel<UserCategoryGrade>();
                        }
                    }
                    if (dataSet != null && dataSet.Tables.Count > 1)
                    {
                        if (dataSet.Tables[1].Rows.Count > 0)
                        {
                            userCategoryGrade.UserCategoryGradeDetail = dataSet.Tables[1].ConvertToList<UserCategoryGradeDetail>();
                        }
                    }
                    statusCode.Data = userCategoryGrade;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITY404";
                    statusCode.Error.Message = "UserCategoryGrade not found.";
                    statusCode.Message = "UserCategoryGrade not found.";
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
        public StatusCode Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                //if (!string.IsNullOrEmpty(parameterString))
                //{
                //    parameterString = string.Format("CM.UserCategoryGradeName  like '%{0}%'", parameterString);
                //}
                var dtUserCategoryGrade = oRP_EmployeeCategoryGrade.Search(parameterString, connectionString, sourceFormId);
                if (dtUserCategoryGrade != null)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.Success;
                    statusCode.Data = dtUserCategoryGrade;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDET404";
                    statusCode.Error.Message = "UserCategoryGrade details not found.";
                    statusCode.Message = "UserCategoryGrade details not found.";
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
        public StatusCode UserCategoryGradeInsertUpdate(UserCategoryGradeInsertUpdate userCategoryGrade, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                oRP_EmployeeCategoryGrade = new RP_UserCategoryGrade(context);
                long effectiveSourceFormId = userCategoryGrade.SourceFormId > 0 ? userCategoryGrade.SourceFormId : 18;
                var dtUserCategoryGrade = oRP_EmployeeCategoryGrade.Search("", connectionString, effectiveSourceFormId);
                int count = 0;
                bool isAddOperation = userCategoryGrade.UserCategoryGradeID == 0;
                if (dtUserCategoryGrade != null)
                {                    
                    count = dtUserCategoryGrade.Where(x => x.UserCategoryGradeName.ToUpper().Trim() == userCategoryGrade.UserCategoryGradeName.ToUpper().Trim()                                                          
                                                     && x.UserCategoryGradeID != userCategoryGrade.UserCategoryGradeID).Count();
                    if (count > 0)
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Error = new Error();
                        statusCode.Error.Code = "DEL001";
                        statusCode.Error.Message = "The UserCategoryGrade Master is already exist.";
                        statusCode.Message = "The UserCategoryGrade Master is already exist.";
                        return statusCode;
                    }
                }
               
                var details = (userCategoryGrade.UserCategoryGradeDetailInsertUpdateDetail != null &&
                               userCategoryGrade.UserCategoryGradeDetailInsertUpdateDetail.Count > 0)
                    ? userCategoryGrade.UserCategoryGradeDetailInsertUpdateDetail
                    : new List<UserCategoryGradeDetailInsertUpdate>
                    {
                        new UserCategoryGradeDetailInsertUpdate
                        {
                            UserCategoryGradeDetailID = 0,
                            UserCategoryGradeID = userCategoryGrade.UserCategoryGradeID,
                            Limit = userCategoryGrade.Limit,
                            IsActive = userCategoryGrade.IsActive,
                        }
                    };

                decimal uCatId = userCategoryGrade.UserCategoryGradeID;
                bool active = userCategoryGrade.IsActive;
                foreach (var item in details)
                {
                    item.UserCategoryGradeID = uCatId;
                    item.IsActive = active;
                    oRP_EmployeeCategoryGrade.UserCategoryGradeInsertUpdate(item, userCategoryGrade.UserCategoryGradeName, entryUserMasterId, entryVersion, connectionString, isAddOperation, effectiveSourceFormId);
                    if (uCatId == 0)
                    {
                        var dtUserCategoryGrade2 = oRP_EmployeeCategoryGrade.Search("", connectionString, effectiveSourceFormId);
                        if (dtUserCategoryGrade2 != null)
                        {
                            var rcrd = dtUserCategoryGrade2.FirstOrDefault(x =>
                                x.UserCategoryGradeName.ToUpper().Trim() == userCategoryGrade.UserCategoryGradeName.ToUpper().Trim()
                                && x.UserCategoryGradeID != userCategoryGrade.UserCategoryGradeID);
                            if (rcrd != null && rcrd.UserCategoryGradeID > 0)
                            {
                                uCatId = rcrd.UserCategoryGradeID;
                            }
                        }
                    }
                }
                statusCode.Data = uCatId;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "UserCategoryGrade save successfully";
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
                short returnValue = oRP_EmployeeCategoryGrade.Delete(uniqueId, entryUserMasterId, connectionString);
                if (returnValue == 1)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "UserCategoryGrade deleted successfully.";
                }
                if (returnValue == -1)
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "CITYDEL404";
                    statusCode.Error.Message = "This UserCategoryGrade does not exist so you can not delete this record.";
                    statusCode.Message = "This UserCategoryGrade does not exist so you can not delete this record.";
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
