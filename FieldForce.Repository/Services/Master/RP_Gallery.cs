using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Master;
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
    public class RP_Gallery :IRP_Gallery
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Gallery()
        {
            context = new SqlDbConnection();
        }

        public RP_Gallery(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method
        public long GalleryInsertUpdate(GalleryInsertUpdate gallery, decimal entryUserMasterId ,string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "ASP_GalleryInsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pGalleryId", gallery.GalleryId);
                parameter.AddParam("@pGalleryType", gallery.GalleryType);
                parameter.AddParam("@pStatus", gallery.Status, DbType.Int32);
                parameter.AddParam("@pEntryUserMasterId", entryUserMasterId, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    gallery.GalleryId = Convert.ToInt64(arrayList[0]);
                }
                return gallery.GalleryId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long GalleryDetailsInsertUpdate(GalleryDetailsInsertUpdate galleryDetails, decimal entryUserMasterId, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spGalleryImage_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pGalleryImageId", galleryDetails.GalleryImageId);
                parameter.AddParam("@pGalleryId", galleryDetails.GalleryId);
                parameter.AddParam("@pGalleryFile", galleryDetails.GalleryFile);
                parameter.AddParam("@pStatus", galleryDetails.Status ,DbType.Int32);
                parameter.AddParam("@pEntryUserMasterId", entryUserMasterId, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    galleryDetails.GalleryImageId = Convert.ToInt64(arrayList[0]);
                }
                return galleryDetails.GalleryImageId;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                throw;
            }

            return 0;
        }
        #endregion
    }
}
