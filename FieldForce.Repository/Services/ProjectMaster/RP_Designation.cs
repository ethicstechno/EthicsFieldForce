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
    public class RP_Designation : IRP_Designation
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_Designation()
        {
            context = new SqlDbConnection();
        }
        public RP_Designation(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<Designation> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtDesignationSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDesignationMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDesignationID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtDesignationSearch, parameter);
                return dtDesignationSearch.ConvertToList<Designation>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public Designation GetById(decimal designationId, string connectionString)
        {
            try
            {
                DataTable dtDesignation = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDesignationMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDesignationID", designationId);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtDesignation, parameter);
                return dtDesignation.ConvertToModel<Designation>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal DesignationInsertUpdate(DesignationInsertUpdate designation, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (designation.DesignationID == 0)
                {
                    parameter.CommandText = "spDesignationMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spDesignationMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pDesignationID", designation.DesignationID, DbType.Decimal);
                parameter.AddParam("@pDesignationName", designation.DesignationName, DbType.Decimal);
                parameter.AddParam("@pIsActive", designation.IsActive);

                if (designation.DesignationID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", designation.SourceFormId > 0 ? designation.SourceFormId : 8, DbType.Int64);
                

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (designation.DesignationID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        designation.DesignationID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, designation.SourceFormId > 0 ? designation.SourceFormId : 8)?
                            .FirstOrDefault(x => string.Equals(x.DesignationName?.Trim(), designation.DesignationName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.DesignationID > 0)
                        {
                            designation.DesignationID = created.DesignationID;
                        }
                    }
                }
                return designation.DesignationID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal designationId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spDesignationMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDesignationID", designationId, DbType.Decimal);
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
