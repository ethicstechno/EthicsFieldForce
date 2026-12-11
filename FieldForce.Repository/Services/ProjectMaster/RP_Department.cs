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
    public class RP_Department : IRP_Department
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_Department()
        {
            context = new SqlDbConnection();
        }
        public RP_Department(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<Department> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtDepartmentSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDepartmentMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDepartmentID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtDepartmentSearch, parameter);
                return dtDepartmentSearch.ConvertToList<Department>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public Department GetById(decimal departmentId, string connectionString)
        {
            try
            {
                DataTable dtDepartment = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDepartmentMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDepartmentID", departmentId);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtDepartment, parameter);
                return dtDepartment.ConvertToModel<Department>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal DepartmentInsertUpdate(DepartmentInsertUpdate department, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (department.DepartmentID == 0)
                {
                    parameter.CommandText = "spDepartmentMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spDepartmentMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pDepartmentID", department.DepartmentID, DbType.Decimal);
                parameter.AddParam("@pDepartmentName", department.DepartmentName, DbType.Decimal);
                parameter.AddParam("@pIsActive", department.IsActive);

                if (department.DepartmentID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", department.SourceFormId > 0 ? department.SourceFormId : 7, DbType.Int64);
                

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (department.DepartmentID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        department.DepartmentID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, department.SourceFormId > 0 ? department.SourceFormId : 7)?
                            .FirstOrDefault(x => string.Equals(x.DepartmentName?.Trim(), department.DepartmentName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.DepartmentID > 0)
                        {
                            department.DepartmentID = created.DepartmentID;
                        }
                    }
                }
                return department.DepartmentID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal departmentId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spDepartmentMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDepartmentID", departmentId, DbType.Decimal);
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
