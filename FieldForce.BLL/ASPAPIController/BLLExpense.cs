using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.Dropdown;
using FieldForceWeb.Repository.Services.Dropdown;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Model.ASPAPIController;
using System.Data;
using FieldForceWeb.Model.Master;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLExpense
    {
        #region Private Variable

        IRP_Expense rp_Expense;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLExpense()
        {
            rp_Expense = new RP_Expense();
        }
        public BLLExpense(SqlDbConnection context)
        {
            rp_Expense = new RP_Expense(context);
        }

        #endregion

        #region Public Method
        public StatusCode GetExpenseList(ExpenseGets expense)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetExpenseList(expense, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetExpenseEntryList(ExpenseEntryGets expense)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetExpenseEntryList(expense, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode ExpenseEntryDetailsGets(ExpenseEntryDetailsGets expense)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.ExpenseEntryDetailsGets(expense, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetExpenseLimit(TripExpenseLimitGet expense)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetExpenseLimit(expense, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }

        public StatusCode GetExpenseFromTripList(TripExpenseGet expense)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetExpenseFromTripList(expense, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetExpenseToApprove(FixedPayloadUserId expense)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetExpenseToApprove(expense, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode ExpenseInsertUpdate(ExpenseInsertupdate expense)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                #region File Path set

                string expenseFilePath1 = string.Empty;
                if (expense != null && expense.FilePath1 != null)
                {
                    if (expense.FilePath1 != "")
                    {
                        if (expense.FilePath1.Contains("ExpenseDocuments"))
                        {
                            expense.FilePath1 = expense.FilePath1.Replace(Helpers.BaseAPIPathURL + "/", "");
                            expenseFilePath1 = expense.FilePath1;
                        }
                        else
                        {
                            expenseFilePath1 = GetExpenseDocumentPath(expense.FilePath1);
                        }
                    }
                }
                expense.FilePath1 = expenseFilePath1;
                string expenseFilePath2 = string.Empty;
                if (expense != null && expense.FilePath2 != null)
                {
                    if (expense.FilePath2 != "")
                    {
                        if (expense.FilePath2.Contains("ExpenseDocuments"))
                        {
                            expense.FilePath2 = expense.FilePath2.Replace(Helpers.BaseAPIPathURL + "/", "");
                            expenseFilePath2 = expense.FilePath2;
                        }
                        else
                        {
                            expenseFilePath2 = GetExpenseDocumentPath(expense.FilePath2);
                        }
                    }
                }
                expense.FilePath2 = expenseFilePath2;
                string expenseFilePath3 = string.Empty;
                if (expense != null && expense.FilePath3 != null)
                {
                    if (expense.FilePath3 != "")
                    {
                        if (expense.FilePath3.Contains("ExpenseDocuments"))
                        {
                            expense.FilePath3 = expense.FilePath3.Replace(Helpers.BaseAPIPathURL + "/", "");
                            expenseFilePath3 = expense.FilePath3;
                        }
                        else
                        {
                            expenseFilePath3 = GetExpenseDocumentPath(expense.FilePath3);
                        }
                    }
                }
                expense.FilePath3 = expenseFilePath3;
                string expenseFilePath4 = string.Empty;
                if (expense != null && expense.FilePath4 != null)
                {
                    if (expense.FilePath4 != "")
                    {
                        if (expense.FilePath4.Contains("ExpenseDocuments"))
                        {

                            expense.FilePath4 = expense.FilePath4.Replace(Helpers.BaseAPIPathURL + "/", "");
                            expenseFilePath4 = expense.FilePath4;
                        }
                        else
                        {
                            expenseFilePath4 = GetExpenseDocumentPath(expense.FilePath4);
                        }
                    }
                }
                expense.FilePath4 = expenseFilePath4;

                #endregion
                rp_Expense = new RP_Expense(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                expense.ExpenseId = rp_Expense.ExpenseInsertUpdate(expense, connectionString);
                if (expense.ExpenseId == 0)
                {
                    context.RollbackTransaction();
                    expense.Success = false;
                    expense.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                expense.Success = true;
                expense.ReturnMessage = "Expense Added Succesfully.";
                statusCode.Data = expense;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Expense Added Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    expense.ExpenseId = Convert.ToInt64(0);
                    expense.Success = true;
                    expense.ReturnMessage = "Expense Added Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Expense Added Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    expense.Success = false;
                    expense.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }

        public StatusCode GetExpenseTypeList(ExpenseTypeGet expenseType)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetExpenseTypeList(expenseType, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetCityCategoryList(CityCategoryGet cityCategory)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetCityCategoryList(cityCategory, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetVehicleTypeTypeList(VehicleTypeGet vehicleType)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetVehicleTypeTypeList(vehicleType, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetExpenseStatusList(ExpenseStatusGet cityCategory)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetExpenseStatusList(cityCategory, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetCityList(ExpenseCityGet expenseCity)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetCityList(expenseCity, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetControlModeList(ControlModeGet controlMode)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Expense.GetControlModeList(controlMode, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode ApproveExpense(ApproveExpense expense)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Expense = new RP_Expense(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                expense.ExpenseId = rp_Expense.ApproveExpense(expense, connectionString);
                if (expense.ExpenseId == 0)
                {
                    expense.Success = false;
                    expense.ReturnMessage = "Something went wrong. Please contact the administration.";
                    expense.ExpenseId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                expense.Success = true;
                expense.ReturnMessage = "Expense Approved Succesfully.";
                statusCode.Data = expense;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Expense Approved Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    expense.Success = true;
                    expense.ReturnMessage = "Expense Approved Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Expense Approved Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    expense.Success = false;
                    expense.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode RejectExpense(RejectExpense expense)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Expense = new RP_Expense(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                expense.ExpenseId = rp_Expense.RejectExpense(expense, connectionString);
                if (expense.ExpenseId == 0)
                {
                    expense.Success = false;
                    expense.ReturnMessage = "Something went wrong. Please contact the administration.";
                    expense.ExpenseId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                expense.Success = true;
                expense.ReturnMessage = "Expense Rejected Succesfully.";
                statusCode.Data = expense;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Expense Rejected Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    expense.Success = true;
                    expense.ReturnMessage = "Expense Rejected Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Expense Rejected Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    expense.Success = false;
                    expense.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }

        public StatusCode ExpenseDelete(ExpenseListDelete expense)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Expense = new RP_Expense(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                expense.ExpenseId = rp_Expense.ExpenseDelete(expense, connectionString);
                if (expense.ExpenseId == 0)
                {
                    expense.Success = false;
                    expense.ReturnMessage = "Something went wrong. Please contact the administration.";
                    expense.ExpenseId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                expense.Success = true;
                expense.ReturnMessage = "Expense Deleted Succesfully.";
                statusCode.Data = expense;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Expense Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    expense.Success = true;
                    expense.ReturnMessage = "Expense Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Expense Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    expense.Success = false;
                    expense.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = expense;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }

        #endregion

        #region "Public/Private Functions"

        private string GetExpenseDocumentPath(string InquiryFilePathString)
        {
            string InquiryFilePath = "";
            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            InquiryFilePath = Path.Combine(Helpers.ExpenseDocuments, myfilename + ".jpeg");
            string accountReturnFilePath = InquiryFilePath.Replace(@"wwwroot/", "");
            if (InquiryFilePathString == "" || InquiryFilePathString.ToLower() == "string")
            {
                accountReturnFilePath = "";
            }
            else
            {
                InquiryFilePathString = InquiryFilePathString.Substring(InquiryFilePathString.IndexOf(',') + 1);
                var bytess = Convert.FromBase64String(InquiryFilePathString);
                using (var imageFile = new FileStream(InquiryFilePath, FileMode.Create))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            var pathToRemove = Helpers.UserPhotosPath;
            if (InquiryFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            pathToRemove = Helpers.BaseAPIPathURL;
            if (InquiryFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            return accountReturnFilePath;

        }

        #endregion
    }
}
