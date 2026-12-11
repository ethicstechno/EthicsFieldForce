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
    public class RP_ControlMode : IRP_ControlMode
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_ControlMode()
        {
            context = new SqlDbConnection();
        }
        public RP_ControlMode(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<ControlMode> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtControlModeSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spControlModeMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pControlModeID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtControlModeSearch, parameter);
                return dtControlModeSearch.ConvertToList<ControlMode>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public ControlMode GetById(decimal controlModeId, string connectionString)
        {
            try
            {
                DataTable dtControlMode = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spControlModeMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pControlModeID", controlModeId);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtControlMode, parameter);
                return dtControlMode.ConvertToModel<ControlMode>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal ControlModeInsertUpdate(ControlModeInsertUpdate controlMode, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (controlMode.ControlModeID == 0)
                {
                    parameter.CommandText = "spControlModeMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spControlModeMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pControlModeID", controlMode.ControlModeID, DbType.Decimal);
                parameter.AddParam("@pControlModeName", controlMode.ControlModeName, DbType.Decimal);
                parameter.AddParam("@pIsActive", controlMode.IsActive);

                if (controlMode.ControlModeID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", controlMode.SourceFormId > 0 ? controlMode.SourceFormId : 9, DbType.Int64);

                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (controlMode.ControlModeID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        controlMode.ControlModeID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, controlMode.SourceFormId > 0 ? controlMode.SourceFormId : 9)?
                            .FirstOrDefault(x => string.Equals(x.ControlModeName?.Trim(), controlMode.ControlModeName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.ControlModeID > 0)
                        {
                            controlMode.ControlModeID = created.ControlModeID;
                        }
                    }
                }
                return controlMode.ControlModeID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal controlModeId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spControlModeMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pControlModeID", controlModeId, DbType.Decimal);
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
