//using FieldForceWeb.API.Controllers.Common;
//using FieldForceWeb.API.oAuthHelpher;
//using FieldForceWeb.BLL.ASPAPIController;
//using FieldForceWeb.BLL.Common;
//using FieldForceWeb.BLL.Customer;
//using FieldForceWeb.BLL.DropDown;
//using FieldForceWeb.BLL.Master;
//using FieldForceWeb.Helper;
//using FieldForceWeb.Model.ASPAPIController;
//using FieldForceWeb.Model.Common;
//using FieldForceWeb.Model.DropDown;
//using FieldForceWeb.Model.Master;
//using FieldForceWeb.Models;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.Extensions.Caching.Memory;
//using Newtonsoft.Json;
//using System.Net;

//namespace FieldForceWeb.API.Controllers.Master
//{
//    public class GalleryController : BaseController
//    {
//        #region Private Variable

//        BLLGallery bllGallery;
//        SessionUtility sessionUtility;
//        BLLAPILoginDetails bllAPILoginDetails;

//        #endregion

//        #region Constructor
//        public GalleryController()
//        {
//            bllGallery = new BLLGallery();
//            bllAPILoginDetails = new BLLAPILoginDetails();
//        }

//        #endregion

//        #region Public Method

//        [AuthorizeAPI]
//        [HttpPost]
//        [Route("api/Gallery/GalleryInsertUpdate")]
//        public GalleryInsertUpdate InquiryInsertUpdate([FromBody] GalleryInsertUpdate gallery)
//        {
//            #region Api Login Details Add    
//            try
//            {
//                string json = JsonConvert.SerializeObject(gallery);
//                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Gallery/GalleryInsertUpdate");
//            }
//            catch (Exception ex)
//            {
//                ExceptionLog.WriteErrorLog(ex);
//            }
//            #endregion
//            try
//            {
//                StatusCode result = bllGallery.GalleryInsertUpdate(gallery, Convert.ToDecimal(this.GetClaimsValue(SessionValue.UserID.ToString())));
//                if (result != null && result.Data != null)
//                {
//                    return (result.Data as GalleryInsertUpdate);
//                }
//            }
//            catch (Exception ex)
//            {
//                ExceptionLog.WriteErrorLog(ex);
//            }
//            return gallery;
//        }
//        #endregion
//    }
//}
