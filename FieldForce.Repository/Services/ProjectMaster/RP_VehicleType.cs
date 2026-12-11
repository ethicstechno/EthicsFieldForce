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
    public class RP_VehicleType : IRP_VehicleType
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_VehicleType()
        {
            context = new SqlDbConnection();
        }
        public RP_VehicleType(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<VehicleType> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtVehicleTypeSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVehicleTypeMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVehicleTypeID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtVehicleTypeSearch, parameter);
                return dtVehicleTypeSearch.ConvertToList<VehicleType>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public VehicleType GetById(decimal vehicleTypeId, string connectionString)
        {
            try
            {
                DataTable dtVehicleType = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spVehicleTypeMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVehicleTypeID", vehicleTypeId);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtVehicleType, parameter);
                return dtVehicleType.ConvertToModel<VehicleType>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal VehicleTypeInsertUpdate(VehicleTypeInsertUpdate vehicleType, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (vehicleType.VehicleTypeID == 0)
                {
                    parameter.CommandText = "spVehicleTypeMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spVehicleTypeMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pVehicleTypeID", vehicleType.VehicleTypeID, DbType.Decimal);
                parameter.AddParam("@pVehicleTypeName", vehicleType.VehicleTypeName, DbType.Decimal);
                parameter.AddParam("@pIsActive", vehicleType.IsActive);

                if (vehicleType.VehicleTypeID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", vehicleType.SourceFormId > 0 ? vehicleType.SourceFormId : 6, DbType.Int64);
                

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (vehicleType.VehicleTypeID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        vehicleType.VehicleTypeID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, vehicleType.SourceFormId > 0 ? vehicleType.SourceFormId : 6)?
                            .FirstOrDefault(x => string.Equals(x.VehicleTypeName?.Trim(), vehicleType.VehicleTypeName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.VehicleTypeID > 0)
                        {
                            vehicleType.VehicleTypeID = created.VehicleTypeID;
                        }
                    }
                }
                return vehicleType.VehicleTypeID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal vehicleTypeId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spVehicleTypeMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pVehicleTypeId", vehicleTypeId, DbType.Decimal);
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
