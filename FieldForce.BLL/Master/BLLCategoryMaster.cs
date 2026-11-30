using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Repository;
using FieldForceWeb.Repository.Services.Dropdown;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Repository.Services.Master;
using FieldForceWeb.Repository.ServiceContracts.Master;

namespace FieldForceWeb.BLL.Masters
{
    public class BLLCategoryMaster
    {
        #region Private Variable

        IRP_CategoryMaster rp_Dropdown;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLCategoryMaster()
        {
            rp_Dropdown = new RP_CategoryMaster();
        }
        public BLLCategoryMaster(SqlDbConnection context)
        {
            rp_Dropdown = new RP_CategoryMaster(context);
        }

        #endregion

        public StatusCode GetCategoryMasterList(CategoryMasterGet categoryMaster)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetCategoryMasterList(categoryMaster, connectionString);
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
    }
}
