using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Expenses;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.ServiceContracts.Expenses;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository.Services.Dropdown;
using FieldForceWeb.Repository.Services.Expenses;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.Expenses
{
    public class BLLExpenses
    {
        #region Private Member
        IRP_Expenses oRP_Expenses;
        //IRP_MenuMaster oRP_MenuMaster;
        #endregion

        #region Constructor
        public BLLExpenses()
        {
            oRP_Expenses = new RP_Expenses();
            //oRP_MenuMaster = new RP_MenuMaster();
        }
        #endregion

        #region Public Methods
        public StatusCode GetExpenseToApprove(ExpenseGet expense)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                List<ExpenseList> UserRoles = new List<ExpenseList>();

                if (expense.StartDate == "" || expense.StartDate == null)
                {
                    expense.StartDate = System.DateTime.Now.Date.ToString();
                }

                if (expense.Enddate == "" || expense.Enddate == null)
                {
                    expense.Enddate = System.DateTime.Now.Date.ToString();
                }

                UserRoles = oRP_Expenses.GetExpenseToApprove(expense, Helpers.ConnectionString);

                if (UserRoles != null)
                {
                    statusCode.Data = UserRoles;
                    statusCode.Message = MessageResources.Success;
                }
                else
                {
                    statusCode.Error = new Error();
                    statusCode.Data = new List<User>();
                    statusCode.Error.Code = "USP404";
                    statusCode.Error.Message = "Expense not found.";
                    statusCode.Message = "Expense User not found.";
                }
                statusCode.Code = (int)HttpStatusCode.OK;
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
                statusCode.Data = new List<User>();
                statusCode.Message = ex.Message;
            }
            return statusCode;
        }

        public StatusCode ExpenseMassApprove(List<ExpenseApprove> expense, decimal userId)
        {
            ExpenseApproveResponse objExpense = new ExpenseApproveResponse();
            StatusCode statusCode = new StatusCode();
            SqlDbConnection context = new SqlDbConnection();
            try
            {
                oRP_Expenses = new RP_Expenses(context);
                context.BeginTransaction(Helpers.ConnectionString, IsolationLevel.Serializable);
                for (int row = 0; row < expense.Count; row++)
                {
                    decimal addExpenseId = 0;
                    expense[row].UserId = userId;
                    addExpenseId = oRP_Expenses.ExpenseMassApprove(expense[row], Helpers.ConnectionString);
                    if(addExpenseId <= 0)
                    {
                        context.RollbackTransaction();
                        objExpense.Success = false;
                        objExpense.ReturnMessage = "Internal server error";
                        statusCode.Data = objExpense;
                        statusCode.Code = (int)HttpStatusCode.InternalServerError;
                        statusCode.Error = new Error();
                        return statusCode;
                    }
                }
                statusCode.Code = (int)HttpStatusCode.OK;
                objExpense.Success = true;
                objExpense.ReturnMessage = "Expense Approve/Reject Succesfully.";
                context.CommitTransaction();
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    objExpense.ExpenseId = Convert.ToInt64(0);
                    objExpense.Success = true;
                    objExpense.ReturnMessage = "Expense Approve/Reject Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = objExpense;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Expense Approve/Reject Succesfully.";

                }
                else
                {
                    context.RollbackTransaction();
                    objExpense.Success = false;
                    objExpense.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = objExpense;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }

        public StatusCode TripByAttendanceIdGet(ExpenseApproveAttendance expense)
        {            
            StatusCode statusCode = new StatusCode();
            List<ExpenseApproveAttendanceList> objListAttendance = new List<ExpenseApproveAttendanceList>();
            try
            {
               objListAttendance = oRP_Expenses.TripByAttendanceIdGet(expense, Helpers.ConnectionString);

                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Data = objListAttendance;
            }
            catch (Exception ex)
            {
                statusCode.Data = objListAttendance;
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
