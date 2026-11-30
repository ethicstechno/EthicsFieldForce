using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Gallery;
using FieldForceWeb.Repository.ServiceContracts.Gallery;
using FieldForceWeb.Repository.Services.Gallery;
using System.Data;
using System.Net;

namespace FieldForceWeb.BLL.Gallery
{
    public class BLLGallerySearch
    {
        #region Private Variable
        IRP_GallerySearch oRP_GallerySearch;
        string connectionString = "";
        #endregion

        #region Constructor
        public BLLGallerySearch()
        {
            oRP_GallerySearch = new RP_GallerySearch();
            connectionString = Helpers.ConnectionString;
        }
        #endregion

        public StatusCode GalleryListing(int type, string entryDateTime, string editDateTime)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                DataTable dtGallery = oRP_GallerySearch.GalleryListing(type, connectionString, entryDateTime, editDateTime);

                if (dtGallery != null && dtGallery.Rows.Count > 0)
                {                                     
                                        
                    List<GallerySearchDetail> galleryList = new List<GallerySearchDetail>();
                    
                    foreach (DataRow row in dtGallery.Rows)
                    {
                        GallerySearchDetail gallery = new GallerySearchDetail
                        {
                            MediaId = Convert.ToInt64(row["MediaId"]),
                            MediaType = Convert.ToInt64(row["MediaType"]),
                            MediaName = row["MediaName"].ToString(),
                            Description = row["Description"].ToString(),
                            FileName = row["FileName"].ToString(),
                            FilePath = row["FilePath"].ToString(),
                            EntryDateTime = Helpers.FormatDateTime(row["EntryDatetime"]),
                            EditDateTime = Helpers.FormatDateTime(row["EditDateTime"])

                        };

                        galleryList.Add(gallery);
                    }
                    if (galleryList != null && galleryList.Count > 0)
                    {
                        statusCode.Data = galleryList;
                        statusCode.Code = (int)HttpStatusCode.OK;
                        statusCode.Message = "Data found successfully";
                        statusCode.Status_cd = "1";
                    }
                    else
                    {
                        statusCode.Code = (int)HttpStatusCode.NotFound;
                        statusCode.Message = "Data Not Found";
                        statusCode.Status_cd = "1";
                    }
                    statusCode.CurrentDateTime = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.NotFound;
                    statusCode.Error = new Error();
                    statusCode.Error.Code = "GAL404";
                    statusCode.Error.Message = "No data found";
                    statusCode.CurrentDateTime = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                }
            }
            catch (Exception ex)
            {
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        

    }
}
