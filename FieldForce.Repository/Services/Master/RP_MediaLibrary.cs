using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository.ServiceContracts.Master;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Master
{
    public class RP_MediaLibrary : IRP_MediaLibrary
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_MediaLibrary()
        {
            context = new SqlDbConnection();
        }
        public RP_MediaLibrary(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method
        public List<MediaLibrary> Search(string parameterString, string connectionString, long sourceFormId = 0)
        {
            try
            {
                DataTable dtDepartmentSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMediaLibrary_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pMediaId", 0);
                parameter.AddParam("@pSourceFormId", sourceFormId);
                context.FillDataTable(connectionString, dtDepartmentSearch, parameter);
                return dtDepartmentSearch.ConvertToList<MediaLibrary>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        public DataTable GetById(decimal mediaId, string connectionString)
        {
            try
            {
                DataTable dtDesignation = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMediaLibrary_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pMediaId", mediaId);
                context.FillDataTable(connectionString, dtDesignation, parameter);
                return dtDesignation;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long MediaLibraryInsertUpdate(MediaLibrary model, decimal entryUserMasterId, string entryVersion, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMediaLibrary_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pMediaId", model.MediaId, DbType.Int64);
                parameter.AddParam("@pMediaName", model.MediaName, DbType.String);
                parameter.AddParam("@pMediaType", model.MediaType, DbType.Int16);
                parameter.AddParam("@pDescription", model.Description, DbType.String);
                parameter.AddParam("@pStatus", model.Status, DbType.Int16);
                parameter.AddParam("@pEntryUserMasterId", entryUserMasterId);
                parameter.AddParam("@pSourceFormId", model.SourceFormId > 0 ? model.SourceFormId : 232, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    model.MediaId = Convert.ToInt64(arrayList[0]);
                }
                return model.MediaId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long MediaFileInsertUpdate(MediaFile file, decimal entryUserMasterId, string connectionString, SqlDbConnection context = null)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMediaFile_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pMediaFileId", file.MediaFileId, DbType.Int64);
                parameter.AddParam("@pMediaId", file.MediaId, DbType.Int64);
                parameter.AddParam("@pFileName", file.FileName, DbType.String);
                parameter.AddParam("@pFilePath", file.FilePath, DbType.String);
                parameter.AddParam("@pStatus", file.Status, DbType.Int64);
                parameter.AddParam("@pEntryUserMasterId", entryUserMasterId);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = (context ?? new SqlDbConnection()).ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    file.MediaFileId = Convert.ToInt64(arrayList[0]);
                }
                return file.MediaFileId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public short Delete(decimal mediaId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spMediaLibrary_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pMediaId", mediaId, DbType.Decimal);
                parameter.AddParam("@returnValue", 0, DbType.Int16, ParameterDirection.Output);                
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    returnValue = Convert.ToInt16(arrayList[0]);
                }
                context.CommitTransaction();
                return returnValue;
            }
            catch (Exception)
            {
                context.RollbackTransaction();
                throw;
            }
        }
        public short DetailsDelete(decimal mediaId, decimal entryUserMasterId, string connectionString)
        {
            try
            {
                short returnValue = 1;
                Parameter parameter = new Parameter();
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                parameter.CommandText = "spMediaLibrary_DetailsDelete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pMediaFileId", mediaId, DbType.Decimal);
                parameter.AddParam("@returnValue", 0, DbType.Int16, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    returnValue = Convert.ToInt16(arrayList[0]);
                }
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
