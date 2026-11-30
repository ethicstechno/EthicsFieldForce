using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.API.oAuthHelpher;

using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.Product;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.DropDown;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.Product
{
    public class ProductDetailsController : BaseController
    {
        #region Private Variable
        BLLProduct bllProduct;
        BLLAPILoginDetails bllAPILoginDetails;
        #endregion

        #region Constructor
        public ProductDetailsController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllProduct = new BLLProduct();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        [AuthorizeAPI]
        [HttpPost]
        [Route("api/ProductDetails/GetProductListPageNoWise")]
        public List<FieldForceWeb.Model.ASPAPIController.ProductDetail> GetProductListPageNoWise([FromBody] ProductListData product)
        {
            if (product == null)
            {
                product = new ProductListData();
            }
            List<FieldForceWeb.Model.ASPAPIController.ProductDetail> myProductList = new List<FieldForceWeb.Model.ASPAPIController.ProductDetail>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(product);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/ProductDetails/GetProductListPageNoWise");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                var result = bllProduct.GetProductListPageNoWise(product);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<FieldForceWeb.Model.ASPAPIController.ProductDetail>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<FieldForceWeb.Model.ASPAPIController.ProductDetail>());
        }

        [HttpPost]
        [Route("api/ProductDetails/DropDown")]
        public ProductSearchList DropDown([FromBody] FixedPayload productSearchList)
        {
            List<ProductSearchList> myProductSearchList = new List<ProductSearchList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(productSearchList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/ProductDetails/DropDown");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var result = bllProduct.GetProductDropdownListGet(productSearchList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as ProductSearchList);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new ProductSearchList());
        }

        [AuthorizeAPI]
        [HttpPost] 
        [Route("api/ProductDetails/GeneratePdf")]
        public IActionResult GeneratePdf([FromBody] InquiryModel inquiry)
        {
            StatusCode response = new StatusCode();
            try
            {
                string getToken = Request.Headers.Authorization;
                getToken = getToken.Replace("Bearer ", "").Replace("bearer ", "").Replace("BEARER ", "");
                string json = JsonConvert.SerializeObject(inquiry);
                bllAPILoginDetails.APIEntryPoint(getToken, json, "api/ProductDetails/GeneratePdf");

                response = bllProduct.GeneratePdf(inquiry);

                if (response.Data != null && response.Data is string pdfUrl)
                    return Ok(new { Url = pdfUrl });
                else
                    return Ok(response);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return Ok(response);
        }

    }
}
