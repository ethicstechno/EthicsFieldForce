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
    public class RP_CityCategory : IRP_CityCategory
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_CityCategory()
        {
            context = new SqlDbConnection();
        }
        public RP_CityCategory(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<CityCategory> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtCityCategorySearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCityCategoryMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityCategoryID", 0);
                parameter.AddParam("@pIsActive", -1);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtCityCategorySearch, parameter);
                return dtCityCategorySearch.ConvertToList<CityCategory>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public CityCategory GetById(decimal cityCategoryId, string connectionString)
        {
            try
            {
                DataTable dtCityCategory = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCityCategoryMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityCategoryID", cityCategoryId);
                parameter.AddParam("@pIsActive", -1);                
                context.FillDataTable(connectionString, dtCityCategory, parameter);
                return dtCityCategory.ConvertToModel<CityCategory>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public decimal CityCategoryInsertUpdate(CityCategoryInsertUpdate cityCategory, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                if (cityCategory.CityCategoryID == 0)
                {
                    parameter.CommandText = "spCityCategoryMaster_Add";
                }
                else
                {
                    parameter.CommandText = "spCityCategoryMaster_Update";
                }
                parameter.CommandType = CommandType.StoredProcedure;

                parameter.AddParam("@pCityCategoryID", cityCategory.CityCategoryID, DbType.Decimal);
                parameter.AddParam("@pCityCategoryName", cityCategory.CityCategoryName, DbType.Decimal);
                parameter.AddParam("@pIsActive", cityCategory.IsActive);

                if (cityCategory.CityCategoryID == 0)
                {
                    parameter.AddParam("@pCreateBy", entryUserMasterId, DbType.Decimal);
                }
                else
                {
                    parameter.AddParam("@pUpdateBy", entryUserMasterId, DbType.Decimal);
                }
                parameter.AddParam("@pSourceFormId", cityCategory.SourceFormId > 0 ? cityCategory.SourceFormId : 17, DbType.Int64);

                //parameter.AddParam("@returnValue", 0, DbType.Decimal, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (cityCategory.CityCategoryID == 0)
                {
                    if (arrayList != null && arrayList.Count > 0 && decimal.TryParse(arrayList[0]?.ToString(), out var insertedId) && insertedId > 0)
                    {
                        cityCategory.CityCategoryID = insertedId;
                    }
                    else
                    {
                        var created = Search("", connectionString, cityCategory.SourceFormId > 0 ? cityCategory.SourceFormId : 17)?
                            .FirstOrDefault(x => string.Equals(x.CityCategoryName?.Trim(), cityCategory.CityCategoryName?.Trim(), StringComparison.OrdinalIgnoreCase));
                        if (created != null && created.CityCategoryID > 0)
                        {
                            cityCategory.CityCategoryID = created.CityCategoryID;
                        }
                    }
                }
                return cityCategory.CityCategoryID;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal cityCategoryId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spCityCategoryMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityCategoryId", cityCategoryId, DbType.Decimal);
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
