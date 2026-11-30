using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ASPAPIController
{
    public class RP_DynamicPage : IRP_DynamicPage
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_DynamicPage()
        {
            context = new SqlDbConnection();
        }

        public RP_DynamicPage(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method

        public List<MoreOptionMenuList> GetMoreOptionMenuList(FixedUserId useridPayload, string connectionString)
        {
            DataTable dtMoreOptionMenuList = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spMoreOptionMenuList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", useridPayload.UserId);
                context.FillDataTable(connectionString, dtMoreOptionMenuList, parameter);
                return dtMoreOptionMenuList.ConvertToList<MoreOptionMenuList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<MoreOptionMenuList>();
        }

        #endregion
    }
}
