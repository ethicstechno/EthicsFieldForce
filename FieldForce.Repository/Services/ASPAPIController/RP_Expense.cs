using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.DropDown;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ASPAPIController
{
    public class RP_Expense : IRP_Expense
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Expense()
        {
            context = new SqlDbConnection();
        }

        public RP_Expense(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method
        public long ExpenseInsertUpdate(ExpenseInsertupdate expense, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpense_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseId", expense.ExpenseId);
                parameter.AddParam("@pCityId", expense.CityId, DbType.Int64);
                parameter.AddParam("@pExpenseTypeId", expense.ExpenseTypeId, DbType.Int64);
                parameter.AddParam("@pControlModeId", expense.ControlModeId, DbType.Int64);
                parameter.AddParam("@pVehicleTypeID", expense.VehicleTypeId, DbType.Int64);
                parameter.AddParam("@pEligibleAmount", expense.EligibleAmount, DbType.Decimal);
                parameter.AddParam("@pMapKm", expense.MapKm, DbType.Decimal);
                parameter.AddParam("@pExpenseAmount", expense.ExpenseAmount, DbType.Decimal);
                parameter.AddParam("@pActualKm", expense.ActualKm, DbType.Decimal);
                parameter.AddParam("@pRemarks", expense.Remarks);
                parameter.AddParam("@pDocumentPath", expense.DocumentPath);
                parameter.AddParam("@pStatusId", expense.StatusId, DbType.Int64);
                parameter.AddParam("@pTripId", expense.TripId, DbType.Int64);
                parameter.AddParam("@pCreateBy", expense.CreateBy);
                parameter.AddParam("@pExpenseDate", expense.ExpenseDate.ToDateYYYYMMDD());
                parameter.AddParam("@pCompanyMasterId", expense.CompanyMasterId, DbType.Decimal);
                parameter.AddParam("@pBranchMasterId", expense.BranchMasterId, DbType.Decimal);
                parameter.AddParam("@pDivisionMasterId", expense.DivisionMasterId, DbType.Decimal);
                parameter.AddParam("@pUserId", expense.UserId, DbType.Int64);
                parameter.AddParam("@pFilePath1", expense.FilePath1);
                parameter.AddParam("@pFilePath2", expense.FilePath2);
                parameter.AddParam("@pFilePath3", expense.FilePath3);
                parameter.AddParam("@pFilePath4", expense.FilePath4);
                parameter.AddParam("@pCategoryMasterId", expense.CategoryMasterId, DbType.Decimal);
                //parameter.AddParam("@pParameterString", expense.ParameterString);
                parameter.AddParam("@pSourceFormId", expense.SourceFormId > 0 ? expense.SourceFormId : 207, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    expense.ExpenseId = Convert.ToInt64(arrayList[0]);
                }
                return expense.ExpenseId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long ExpenseDelete(ExpenseListDelete expense, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpense_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseId", expense.ExpenseId);
                parameter.AddParam("@pRemarks", expense.Remarks);
                parameter.AddParam("@pUserId", expense.UserId, DbType.Int64);
                //parameter.AddParam("@pParameterString", expense.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    expense.ExpenseId = Convert.ToInt64(arrayList[0]);
                }
                return expense.ExpenseId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<TripExpense> GetExpenseFromTripList(TripExpenseGet expense, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserCategoryGrade_GetTripList";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityId", expense.CityId);
                parameter.AddParam("@pCityCategoryId", expense.CityCategoryId, DbType.Int64);
                parameter.AddParam("@pControlModeId", expense.ControlModeId, DbType.Int64);
                parameter.AddParam("@pVehicleTypeId", expense.VehicleTypeId, DbType.Int64);
                parameter.AddParam("@pExpenseTypeId", expense.ExpenseTypeId, DbType.Int64);
                parameter.AddParam("@pStartDate", expense.StartDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", expense.EndDate.ToDateYYYYMMDD());
                parameter.AddParam("@pUserId", expense.UserId);
               // parameter.AddParam("@pParameterString", expense.ParameterString);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<TripExpense>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<TripExpense>();
        }        
        public List<TripExpense> GetExpenseLimit(TripExpenseLimitGet expense, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserCategoryGrade_GetLimit";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityId", expense.CityId);
                parameter.AddParam("@pCityCategoryId", expense.CityCategoryId, DbType.Int64);
                parameter.AddParam("@pControlModeId", expense.ControlModeId, DbType.Int64);
                parameter.AddParam("@pVehicleTypeId", expense.VehicleTypeId, DbType.Int64);
                parameter.AddParam("@pExpenseTypeId", expense.ExpenseTypeId, DbType.Int64);
                parameter.AddParam("@pExpenseDate", expense.ExpenseDate.ToDateYYYYMMDD());
                parameter.AddParam("@pUserId", expense.UserId);
                //parameter.AddParam("@pParameterString", expense.ParameterString);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<TripExpense>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<TripExpense>();
        }
        public List<Expense> GetExpenseList(ExpenseGets expense, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpense_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseId", expense.ExpenseId, DbType.Int64);
                parameter.AddParam("@pStatusId", expense.StatusId, DbType.Int64);
                parameter.AddParam("@pStartDate", expense.FromDate.ToDateYYYYMMDD());
                parameter.AddParam("@pEndDate", expense.ToDate.ToDateYYYYMMDD());
                parameter.AddParam("@pUserId", expense.UserId);
                //parameter.AddParam("@pParameterString", expense.ParameterString);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<Expense>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Expense>();
        }

        public List<ExpenseEntryList> GetExpenseEntryList(ExpenseEntryGets expense, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpenseEntry_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseId", expense.ExpenseId, DbType.Int64);
                if(expense.FromDate != null && expense.FromDate != "string" && expense.FromDate != "")
                {
                    parameter.AddParam("@pStartDate", expense.FromDate.ToDateYYYYMMDD());
                }
                if (expense.ToDate != null && expense.ToDate != "string" && expense.ToDate != "")
                {
                    parameter.AddParam("@pEndDate", expense.ToDate.ToDateYYYYMMDD());
                }
                parameter.AddParam("@pStatusId", expense.StatusId, DbType.Int64);               
                parameter.AddParam("@pUserId", expense.UserId);
                parameter.AddParam("@pParameterString", expense.ParameterString);
                parameter.AddParam("@pSourceFormId", expense.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<ExpenseEntryList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<ExpenseEntryList>();
        }
        public List<Expense> ExpenseEntryDetailsGets(ExpenseEntryDetailsGets expense, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpenseEntryDetails";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseId", expense.ExpenseId, DbType.Int64);                
                parameter.AddParam("@pUserId", expense.UserId);
                parameter.AddParam("@pParameterString", expense.ParameterString);
                parameter.AddParam("@pSourceFormId", expense.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<Expense>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Expense>();
        }

        public List<Expense> GetExpenseToApprove(FixedPayloadUserId expense, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUsers_GetExpenseToApprove";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", expense.UserId);
               // parameter.AddParam("@pParameterString", expense.ParameterString);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<Expense>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<Expense>();
        }
        public long ApproveExpense(ApproveExpense expense, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpense_ApproveByAuthorizeUser";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseId", expense.ExpenseId);
                parameter.AddParam("@pRemarks", expense.Remarks);
                parameter.AddParam("@pApprovedAmount", expense.ApprovedAmount);
                parameter.AddParam("@pUserId", expense.UserId, DbType.Int64);
                //parameter.AddParam("@pParameterString", expense.ParameterString);
                //parameter.AddParam("@pCategoryMasterId", expense.CategoryMasterId, DbType.Decimal);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    expense.ExpenseId = Convert.ToInt64(arrayList[0]);
                }
                return expense.ExpenseId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long RejectExpense(RejectExpense expense, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpense_RejectByAuthorizeUser";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseId", expense.ExpenseId);
                parameter.AddParam("@pRejectRemarks", expense.ExpenseRejectRemarks);
                parameter.AddParam("@pUserId", expense.UserId, DbType.Int64);
                //parameter.AddParam("@pParameterString", expense.ParameterString);
                //parameter.AddParam("@pCategoryMasterId", expense.CategoryMasterId, DbType.Decimal);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    expense.ExpenseId = Convert.ToInt64(arrayList[0]);
                }
                return expense.ExpenseId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<CityCategory> GetCityCategoryList(CityCategoryGet cityCategory, string connectionString)
        {
            DataTable dtExpenseTypeDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCityCategoryMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityCategoryId", cityCategory.CityCategoryId);
                parameter.AddParam("@pUserId", cityCategory.UserId);
                //parameter.AddParam("@pCategoryMasterId", cityCategory.CategoryMasterId, DbType.Decimal);
                //parameter.AddParam("@pParameterString", cityCategory.ParameterString);
                context.FillDataTable(connectionString, dtExpenseTypeDetails, parameter);
                return dtExpenseTypeDetails.ConvertToList<CityCategory>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<CityCategory>();
        }
        public List<ExpenseType> GetExpenseTypeList(ExpenseTypeGet expenseType, string connectionString)
        {
            DataTable dtExpenseTypeDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserCategoryGrade_GetExpenseType";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityId", expenseType.CityId);
                parameter.AddParam("@pExpenseDate", expenseType.ExpenseDate.ToDateYYYYMMDD());
                parameter.AddParam("@pUserId", expenseType.UserId);
                //parameter.AddParam("@pParameterString", expenseType.ParameterString);
                //parameter.AddParam("@pCategoryMasterId", expenseType.CategoryMasterId, DbType.Decimal);
                context.FillDataTable(connectionString, dtExpenseTypeDetails, parameter);
                return dtExpenseTypeDetails.ConvertToList<ExpenseType>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<ExpenseType>();
        }
        public List<ControlMode> GetControlModeList(ControlModeGet controlMode, string connectionString)
        {
            DataTable dtExpenseTypeDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserCategoryGrade_GetControlMode";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityId", controlMode.CityId);
                parameter.AddParam("@pExpenseTypeId", controlMode.ExpenseTypeId);
                parameter.AddParam("@pUserId", controlMode.UserId);
                //parameter.AddParam("@pParameterString", controlMode.ParameterString);
                context.FillDataTable(connectionString, dtExpenseTypeDetails, parameter);
                return dtExpenseTypeDetails.ConvertToList<ControlMode>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<ControlMode>();
        }
        public List<VehicleType> GetVehicleTypeTypeList(VehicleTypeGet vehicleType, string connectionString)
        {
            DataTable dtExpenseTypeDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserCategoryGrade_GetVehicleType";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityId", vehicleType.CityId);
                parameter.AddParam("@pExpenseTypeId", vehicleType.ExpenseTypeId);
                parameter.AddParam("@pUserId", vehicleType.UserId);
                //parameter.AddParam("@pParameterString", vehicleType.ParameterString);
                context.FillDataTable(connectionString, dtExpenseTypeDetails, parameter);
                return dtExpenseTypeDetails.ConvertToList<VehicleType>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<VehicleType>();
        }
        public List<ExpenseStatus> GetExpenseStatusList(ExpenseStatusGet cityCategory, string connectionString)
        {
            DataTable dtExpenseTypeDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpenseStatusMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseStatusId", cityCategory.ExpenseStatusId);               
                //parameter.AddParam("@pUserId", cityCategory.UserId);
                //parameter.AddParam("@pParameterString", cityCategory.ParameterString);
                //parameter.AddParam("@pCategoryMasterId", cityCategory.CategoryMasterId, DbType.Decimal);
                context.FillDataTable(connectionString, dtExpenseTypeDetails, parameter);
                return dtExpenseTypeDetails.ConvertToList<ExpenseStatus>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<ExpenseStatus>();
        }
        public List<ExpenseCity> GetCityList(ExpenseCityGet expenseCity, string connectionString)
        {
            DataTable dtExpenseTypeDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpense_CityMasterList";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseDate", expenseCity.ExpenseDate.ToDateYYYYMMDD());
                parameter.AddParam("@pUserId", expenseCity.UserId);
                //parameter.AddParam("@pParameterString", expenseCity.ParameterString);
                context.FillDataTable(connectionString, dtExpenseTypeDetails, parameter);
                return dtExpenseTypeDetails.ConvertToList<ExpenseCity>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<ExpenseCity>();
        }
        
        
        #endregion
    }
}
