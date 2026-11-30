using FieldForceWeb.Model.Expenses;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Expenses
{
    public interface IRP_Expenses
    {
        public List<ExpenseList> GetExpenseToApprove(ExpenseGet expense, string connectionString);
        public decimal ExpenseMassApprove(ExpenseApprove expense, string connectionString);
        public List<ExpenseApproveAttendanceList> TripByAttendanceIdGet(ExpenseApproveAttendance expense, string connectionString);
    }
}
