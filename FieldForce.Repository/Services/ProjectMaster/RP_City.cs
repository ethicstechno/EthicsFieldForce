using FieldForceWeb.Model.MoreOption;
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
    public class RP_City : IRP_City
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_City()
        {
            context = new SqlDbConnection();
        }
        public RP_City(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<City> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtCitySearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCityMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityID", 0);
                parameter.AddParam("@pStateID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtCitySearch, parameter);
                return dtCitySearch.ConvertToList<City>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<City> SearchbyStateID(decimal stateID, string connectionString)
        {
            try
            {
                DataTable dtCitySearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCityMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityID", 0);
                parameter.AddParam("@pStateID", stateID);
                parameter.AddParam("@pIsActive", -1);
                context.FillDataTable(connectionString, dtCitySearch, parameter);
                return dtCitySearch.ConvertToList<City>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public City GetById(decimal cityId, string connectionString)
        {
            try
            {
                DataTable dtCity = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCityMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityID", cityId);
                parameter.AddParam("@pStateID", 0);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtCity, parameter);
                return dtCity.ConvertToModel<City>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal CityInsertUpdate(CityInsertUpdate city, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (city.CityID == 0)
                {
                    parameter.CommandText = "spCityMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spCityMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pCityID", city.CityID, DbType.Decimal);
                parameter.AddParam("@pCityName", city.CityName, DbType.Decimal);
                parameter.AddParam("@pStateID", city.StateID, DbType.Decimal);
                parameter.AddParam("@pCityCategoryID", city.CityCategoryID);
                parameter.AddParam("@pZoneID", city.ZoneID);
                parameter.AddParam("@pIsActive", city.IsActive);

                if (city.CityID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", city.SourceFormId > 0 ? city.SourceFormId : 16, DbType.Int64);

                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (city.CityID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        city.CityID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, city.SourceFormId > 0 ? city.SourceFormId : 16)?
                            .FirstOrDefault(x => string.Equals(x.CityName?.Trim(), city.CityName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.CityID > 0)
                        {
                            city.CityID = created.CityID;
                        }
                    }
                }
                return city.CityID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal cityId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spCityMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityId", cityId, DbType.Decimal);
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
        public List<TourPlanCity> CitySearchListPageNoWiseGet(CityNamePageNoWise model, string connectionString)
        {
            try
            {
                DataTable dtCitySearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCitySearchListPageNoWise_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pParameterString", model.ParameterString);
                parameter.AddParam("@pPageNo", model.PageNo);
                context.FillDataTable(connectionString, dtCitySearch, parameter);
                return dtCitySearch.ConvertToList<TourPlanCity>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        #endregion
    }
}
