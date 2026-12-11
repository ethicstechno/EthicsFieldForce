using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository.ServiceContracts.ProjectMaster;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ProjectMaster
{
    public class RP_ExpenseType : IRP_ExpenseType
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_ExpenseType()
        {
            context = new SqlDbConnection();
        }
        public RP_ExpenseType(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<ExpenseType> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtExpenseTypeSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpenseTypeMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseTypeID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtExpenseTypeSearch, parameter);
                return dtExpenseTypeSearch.ConvertToList<ExpenseType>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public ExpenseType GetById(decimal expenseTypeId, string connectionString)
        {
            try
            {
                DataTable dtExpenseType = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spExpenseTypeMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseTypeID", expenseTypeId);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtExpenseType, parameter);
                return dtExpenseType.ConvertToModel<ExpenseType>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal ExpenseTypeInsertUpdate(ExpenseTypeInsertUpdate expenseType, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (expenseType.ExpenseTypeID == 0)
                {
                    parameter.CommandText = "spExpenseTypeMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spExpenseTypeMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pExpenseTypeID", expenseType.ExpenseTypeID, DbType.Decimal);
                parameter.AddParam("@pExpenseTypeName", expenseType.ExpenseTypeName);
                parameter.AddParam("@pControlModeId", expenseType.ControlModeID, DbType.Decimal);
                parameter.AddParam("@pVehicleTypeId", expenseType.VehicleTypeID, DbType.Decimal);
                parameter.AddParam("@pIsActive", expenseType.IsActive);

                if (expenseType.ExpenseTypeID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", expenseType.SourceFormId > 0 ? expenseType.SourceFormId : 10, DbType.Int64);

                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (expenseType.ExpenseTypeID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        expenseType.ExpenseTypeID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, expenseType.SourceFormId > 0 ? expenseType.SourceFormId : 10)?
                            .FirstOrDefault(x => string.Equals(x.ExpenseTypeName?.Trim(), expenseType.ExpenseTypeName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.ExpenseTypeID > 0)
                        {
                            expenseType.ExpenseTypeID = created.ExpenseTypeID;
                        }
                    }
                }
                return expenseType.ExpenseTypeID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal expenseTypeId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spExpenseTypeMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pExpenseTypeID", expenseTypeId, DbType.Decimal);
                parameter.AddParam("@pDeleteBy", entryUserMasterId, DbType.Decimal);
                //parameter.AddParam("@returnValue", 0, DbType.Int16, ParameterDirection.Output);                
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                //if (arrayList != null && arrayList.Count > 0)
                //{
                //    returnValue = Convert.ToInt16(arrayList[0]);
                //}
                context.CommitTransaction();
                return returnValue;
            }
            catch (Exception)
            {
                context.RollbackTransaction();
                throw;
            }
        }
        #endregion
    }
}
