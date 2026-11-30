using FieldForceWeb.Helper;
using FieldForceWeb.Model.Expenses;
using FieldForceWeb.Repository.ServiceContracts.Expenses;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Expenses
{
    public class RP_Expenses : IRP_Expenses
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_Expenses()
        {
            context = new SqlDbConnection();
        }
        public RP_Expenses(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<ExpenseList> GetExpenseToApprove(ExpenseGet expense, string connectionString)
        {
            try
            {
                DataTable dtUser = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsers_GetExpenseToApprove";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", expense.UserId);
                parameter.AddParam("@pStartDate", expense.StartDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEnddate", expense.Enddate.ToDateYYYYMMDD());
                parameter.AddParam("@pEntryUserId", expense.EntryUserId); 
                parameter.AddParam("@pUserIdFilter", expense.UserIdFilter); 
                parameter.AddParam("@pCompanyMasterId", expense.CompanyMasterId);
                context.FillDataTable(connectionString, dtUser, parameter);
                return dtUser.ConvertToList<ExpenseList>();
            }
            catch (Exception e)
            {
				ExceptionLog.WriteErrorLog(e);
				throw;
            }
        }

        public decimal ExpenseMassApprove(ExpenseApprove expense, string connectionString)
        {
            decimal myId = 0;
            try
            {
                DataTable dtUser = new DataTable();
                Parameter parameter = new Parameter();
                if (expense.IsApprove)
                {
                    parameter.CommandText = "spExpense_ApproveByAuthorizeUser";
                }
                else
                {
                    parameter.CommandText = "spExpense_RejectByAuthorizeUser";
                }
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseId", expense.ExpenseId);
                parameter.AddParam("@pUserId", expense.UserId);
                if (expense.IsApprove)
                {
                    parameter.AddParam("@pApprovedAmount", expense.ApprovedAmount, DbType.Decimal);
                }

                if (expense.IsApprove)
                {
                    parameter.AddParam("@pRemarks", expense.Remarks);
                }
                else
                {
                    parameter.AddParam("@pRejectRemarks", expense.Remarks);
                }
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                decimal returnId = 0;
                if (arrayList != null && arrayList.Count > 0)
                {
                    returnId = Convert.ToInt64(arrayList[0]);
                }                
                return returnId;
            }
            catch (Exception e)
            {
				ExceptionLog.WriteErrorLog(e);
				throw;
            }
            return myId;
        }

        public List<ExpenseApproveAttendanceList> TripByAttendanceIdGet(ExpenseApproveAttendance expense, string connectionString)
        {
            try
            {
                DataTable dtUser = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spTripMaster_GetByAttendanceId";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAttendanceId", expense.AttendanceID);
                context.FillDataTable(connectionString, dtUser, parameter);
                return dtUser.ConvertToList<ExpenseApproveAttendanceList>();
            }
            catch (Exception e)
            {
				ExceptionLog.WriteErrorLog(e);
				throw;
            }
        }

        #endregion
    }
}
