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
    public class RP_Zone : IRP_Zone
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_Zone()
        {
            context = new SqlDbConnection();
        }
        public RP_Zone(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<Zone> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtZoneSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spZoneMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pZoneID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtZoneSearch, parameter);
                return dtZoneSearch.ConvertToList<Zone>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public Zone GetById(decimal zoneId, string connectionString)
        {
            try
            {
                DataTable dtZone = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spZoneMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pZoneID", zoneId);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtZone, parameter);
                return dtZone.ConvertToModel<Zone>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal ZoneInsertUpdate(ZoneInsertUpdate zone, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (zone.ZoneID == 0)
                {
                    parameter.CommandText = "spZoneMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spZoneMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pZoneID", zone.ZoneID, DbType.Decimal);
                parameter.AddParam("@pZoneName", zone.ZoneName, DbType.Decimal);
                parameter.AddParam("@pIsActive", zone.IsActive);

                if (zone.ZoneID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", zone.SourceFormId > 0 ? zone.SourceFormId : 15, DbType.Int64);
                

                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                //if (arrayList != null && arrayList.Count > 0)
                //{
                //    zone.ZoneID = Convert.ToDecimal(arrayList[0]);
                //}
                return zone.ZoneID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal zoneId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spZoneMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pZoneId", zoneId, DbType.Decimal);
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
