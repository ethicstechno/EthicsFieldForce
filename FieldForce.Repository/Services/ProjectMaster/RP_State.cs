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
    public class RP_State : IRP_State
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_State()
        {
            context = new SqlDbConnection();
        }
        public RP_State(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<State> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtStateSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spStateMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pStateID", 0);
                parameter.AddParam("@pCountryID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtStateSearch, parameter);
                return dtStateSearch.ConvertToList<State>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<State> SearchbyCountry(decimal countryId, string connectionString)
        {
            try
            {
                DataTable dtStateSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spStateMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pStateID", 0);
                parameter.AddParam("@pCountryID", countryId);
                parameter.AddParam("@pIsActive", -1);
                context.FillDataTable(connectionString, dtStateSearch, parameter);
                return dtStateSearch.ConvertToList<State>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public State GetById(decimal stateId, string connectionString)
        {
            try
            {
                DataTable dtState = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spStateMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pStateID", stateId);
                parameter.AddParam("@pCountryID", 0);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtState, parameter);
                return dtState.ConvertToModel<State>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal StateInsertUpdate(StateInsertUpdate state, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (state.StateID == 0)
                {
                    parameter.CommandText = "spStateMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spStateMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pStateID", state.StateID, DbType.Decimal);
                parameter.AddParam("@pCountryID", state.CountryID, DbType.Decimal);
                parameter.AddParam("@pStateCode", state.StateCode);
                parameter.AddParam("@pStateName", state.StateName);              
                parameter.AddParam("@pIsActive", state.IsActive);

                if (state.StateID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", state.SourceFormId > 0 ? state.SourceFormId : 14, DbType.Int64);

                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (state.StateID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        state.StateID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, state.SourceFormId > 0 ? state.SourceFormId : 14)?
                            .FirstOrDefault(x => string.Equals(x.StateName?.Trim(), state.StateName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.StateID > 0)
                        {
                            state.StateID = created.StateID;
                        }
                    }
                }
                return state.StateID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal stateId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spStateMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pStateId", stateId, DbType.Decimal);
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
