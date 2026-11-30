using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_Expense
    {
        #region
        public List<Expense> GetExpenseList(ExpenseGets expense, string connectionString);
        public List<ExpenseEntryList> GetExpenseEntryList(ExpenseEntryGets expense, string connectionString);
        public List<Expense> ExpenseEntryDetailsGets(ExpenseEntryDetailsGets expense, string connectionString);
        public List<TripExpense> GetExpenseFromTripList(TripExpenseGet expense, string connectionString);
        public List<TripExpense> GetExpenseLimit(TripExpenseLimitGet expense, string connectionString);
        public List<Expense> GetExpenseToApprove(FixedPayloadUserId expense, string connectionString);
        public long ExpenseInsertUpdate(ExpenseInsertupdate expense, string connectionString);
        public List<ExpenseType> GetExpenseTypeList(ExpenseTypeGet expenseType, string connectionString);
        public List<VehicleType> GetVehicleTypeTypeList(VehicleTypeGet vehicleType, string connectionString);
        public List<ExpenseStatus> GetExpenseStatusList(ExpenseStatusGet cityCategory, string connectionString);
        public List<ExpenseCity> GetCityList(ExpenseCityGet expenseCity, string connectionString);
        public List<CityCategory> GetCityCategoryList(CityCategoryGet cityCategory, string connectionString);
        public List<ControlMode> GetControlModeList(ControlModeGet controlMode, string connectionString);
        public long ApproveExpense(ApproveExpense expense, string connectionString);
        public long RejectExpense(RejectExpense expense, string connectionString);
        public long ExpenseDelete(ExpenseListDelete expense, string connectionString);

        #endregion

    }
}
