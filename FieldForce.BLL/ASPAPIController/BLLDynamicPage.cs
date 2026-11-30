using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLDynamicPage
    {
        #region Private Variable

        IRP_DynamicPage rp_DynamicPage;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLDynamicPage()
        {
            rp_DynamicPage = new RP_DynamicPage();
        }
        public BLLDynamicPage(SqlDbConnection context)
        {
            rp_DynamicPage = new RP_DynamicPage(context);
        }

        #endregion

        #region Public Method
             
        public StatusCode GetMoreOptionMenuList(FixedUserId useridPayload)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_DynamicPage.GetMoreOptionMenuList(useridPayload, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }

        #endregion
    }
}
