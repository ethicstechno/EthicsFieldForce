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
    public class RP_UserCategoryGrade : IRP_UserCategoryGrade
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_UserCategoryGrade()
        {
            context = new SqlDbConnection();
        }
        public RP_UserCategoryGrade(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<UserCategoryGrade> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtUserCategoryGradeSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spEmployeeCategoryGrade_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserCategoryGradeID", 0);
                parameter.AddParam("@pSourceFormId", sourceFormId);
               // parameter.AddParam("@pIsActive", -1);
                context.FillDataTable(connectionString, dtUserCategoryGradeSearch, parameter);
                return dtUserCategoryGradeSearch.ConvertToList<UserCategoryGrade>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public DataSet GetById(decimal userCategoryGradeId, string connectionString)
        {
            try
            {
                DataSet dtUserCategoryGrade = new DataSet();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spUserCategoryGradeMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserCategoryGradeID", userCategoryGradeId);
                //parameter.AddParam("@pIsActive", -1);                
                context.FillDataSet(connectionString, dtUserCategoryGrade, parameter);
                return dtUserCategoryGrade;
                  //  dtUserCategoryGrade.ConvertToList<UserCategoryGrade>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal UserCategoryGradeInsertUpdate(UserCategoryGradeDetailInsertUpdate userCategoryGrade, string userCategoryGradeName, decimal entryUserMasterId, string entryVersion, string connectionString, bool isAddOperation, long sourceFormId = 18)
        {
            try
            {
                Parameter parameter = new Parameter();
                //if (userCategoryGrade.UserCategoryGradeID == 0)
                {
                    parameter.CommandText = "spEmployeeCategoryGrade_Add";
                }
                //else
                //{
                //    parameter.CommandText = "spEmployeeCategoryGradeDetail_Update";
                //}
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pUserCategoryGradeID", userCategoryGrade.UserCategoryGradeID, DbType.Decimal);
                parameter.AddParam("@pUserCategoryGradeName", userCategoryGradeName);
                parameter.AddParam("@pCityCategoryId", userCategoryGrade.CityCategoryId, DbType.Decimal);
                parameter.AddParam("@pExpenseTypeId", userCategoryGrade.ExpenseTypeId);
                parameter.AddParam("@pControlModeID", userCategoryGrade.ControlModeId);
                parameter.AddParam("@pVehicleTypeID", userCategoryGrade.VehicleTypeId);
                parameter.AddParam("@pLimit", userCategoryGrade.Limit,DbType.Decimal);
                parameter.AddParam("@pUserId", entryUserMasterId, DbType.Decimal);
                parameter.AddParam("@pIsActive", userCategoryGrade.IsActive);
                parameter.AddParam("@pIsAddOperation", isAddOperation);

                //if (userCategoryGrade.UserCategoryGradeID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", sourceFormId > 0 ? sourceFormId : 18, DbType.Int64);
                //else
                //{
                //    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                //}                
                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                //if (arrayList != null && arrayList.Count > 0)
                //{
                //    userCategoryGrade.UserCategoryGradeID = Convert.ToDecimal(arrayList[0]);
                //}
                return userCategoryGrade.UserCategoryGradeID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal userCategoryGradeId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spUserCategoryGradeMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserCategoryGradeId", userCategoryGradeId, DbType.Decimal);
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
