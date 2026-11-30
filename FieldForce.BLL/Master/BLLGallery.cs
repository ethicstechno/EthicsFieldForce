using FieldForceWeb.Helper;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Model.ASPAPIController;
using System.Net;
using FieldForceWeb.Model.Common;
using System.Data;
using FieldForceWeb.Repository.ServiceContracts.Master;
using FieldForceWeb.Repository.Services.Master;
using FieldForceWeb.Model.Master;

namespace FieldForceWeb.BLL.Master
{
    public class BLLGallery
    {
        #region Private Variable

        IRP_Gallery rp_Gallery;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLGallery()
        {
            rp_Gallery = new RP_Gallery();
        }
        public BLLGallery(SqlDbConnection context)
        {
            rp_Gallery = new RP_Gallery(context);
        }

        #endregion

        #region Public Method
        public StatusCode GalleryInsertUpdate(GalleryInsertUpdate gallery , decimal entryUserMasterId)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Gallery = new RP_Gallery(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                gallery.GalleryId = rp_Gallery.GalleryInsertUpdate(gallery, entryUserMasterId, connectionString);
                if (gallery.GalleryId == 0)
                {
                    context.RollbackTransaction();
                    statusCode.Data = gallery;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }

                if (gallery.GalleryDetails != null && gallery.GalleryDetails.Count > 0)
                {
                    for (int row = 0; row < gallery.GalleryDetails.Count; row++)
                    {
                        if (gallery.GalleryDetails[row].GalleryImageId > 0)
                        {
                            try
                            {
                                gallery.GalleryDetails[row].GalleryId = gallery.GalleryId;
                                GalleryDetailsInsertUpdate galleryDetails = gallery.GalleryDetails[row] as GalleryDetailsInsertUpdate;
                                if (gallery.GalleryDetails[row].GalleryImageId == 0 && gallery.GalleryDetails[row].GalleryId > 0)
                                {
                                    gallery.GalleryDetails[row].GalleryId = gallery.GalleryDetails[row].GalleryId;
                                }
                                gallery.GalleryDetails[row].GalleryImageId = rp_Gallery.GalleryDetailsInsertUpdate(galleryDetails, entryUserMasterId, connectionString);
                                if (gallery.GalleryDetails[row].GalleryImageId == 0)
                                {
                                    context.RollbackTransaction();
                                    statusCode.Data = gallery;
                                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                                    statusCode.Message = "Something went wrong. Please contact the administration.";
                                    statusCode.Error.Code = "INQRYR406";
                                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                                    return statusCode;
                                }

                            }
                            catch (Exception ex)
                            {
                                if (!(ex.Message.Contains("S :")))
                                {
                                    context.RollbackTransaction();
                                    statusCode.Data = gallery;
                                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                                    statusCode.Error = new Error();
                                    statusCode.Error.GetExceptionError(ex.Message);
                                    ExceptionLog.WriteErrorLog(ex);
                                    return statusCode;
                                }
                            }
                        }
                        //else
                        //{
                        //    if (inquiry.InquiryDetails[row].InquiryDetailsId == 0 && inquiry.InquiryDetails[row].CurentDocumentDetailsId > 0)
                        //    {
                        //        inquiry.InquiryDetails[row].InquiryDetailsId = inquiry.InquiryDetails[row].CurentDocumentDetailsId;
                        //    }
                        //    if (inquiry.InquiryDetails[row].InquiryDetailsId > 0)
                        //    {
                        //        decimal mInquiryDetailsId = rp_Gallery.InquiryDetailsDelete(inquiry.InquiryDetails[row], connectionString);
                        //        if (mInquiryDetailsId == 0)
                        //        {
                        //            context.RollbackTransaction();
                        //            inquiry.Success = false;
                        //            inquiry.ReturnMessage = "Something went wrong. Please contact the administration.";
                        //            statusCode.Data = inquiry;
                        //            statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                        //            statusCode.Message = "Something went wrong. Please contact the administration.";
                        //            statusCode.Error.Code = "INQRYR406";
                        //            statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                        //            return statusCode;
                        //        }
                        //    }
                        //}
                    }
                }
                else
                {
                    context.RollbackTransaction();
                    statusCode.Data = gallery;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "At least one piece of information is required.";
                    statusCode.Error.Code = "INQRYR406";
                    statusCode.Error.Message = "At least one piece of information is required.";
                    return statusCode;
                }
                context.CommitTransaction();
                statusCode.Data = gallery;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Gallery Add/Update Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    context.CommitTransaction();
                    statusCode.Data = gallery;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Gallery Add/Update Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    statusCode.Data = gallery;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        #endregion
    }
}
