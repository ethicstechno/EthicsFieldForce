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
    public class RP_Country : IRP_Country
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_Country()
        {
            context = new SqlDbConnection();
        }
        public RP_Country(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<Country> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtCountrySearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCountryMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCountryID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtCountrySearch, parameter);
                return dtCountrySearch.ConvertToList<Country>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public Country GetById(decimal countryId, string connectionString)
        {
            try
            {
                DataTable dtCountry = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCountryMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCountryID", countryId);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtCountry, parameter);
                return dtCountry.ConvertToModel<Country>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal CountryInsertUpdate(CountryInsertUpdate country, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (country.CountryID == 0)
                {
                    parameter.CommandText = "spCountryMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spCountryMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pCountryID", country.CountryID, DbType.Decimal);
                parameter.AddParam("@pCountryName", country.CountryName, DbType.Decimal);
                parameter.AddParam("@pCountryCode", country.CountryCode, DbType.Decimal);
                parameter.AddParam("@pIsActive", country.IsActive);

                if (country.CountryID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", country.SourceFormId > 0 ? country.SourceFormId : 13, DbType.Int64);

                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (country.CountryID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        country.CountryID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, country.SourceFormId > 0 ? country.SourceFormId : 13)?
                            .FirstOrDefault(x => string.Equals(x.CountryName?.Trim(), country.CountryName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.CountryID > 0)
                        {
                            country.CountryID = created.CountryID;
                        }
                    }
                }
                return country.CountryID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal countryId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spCountryMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCountryID", countryId, DbType.Decimal);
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
