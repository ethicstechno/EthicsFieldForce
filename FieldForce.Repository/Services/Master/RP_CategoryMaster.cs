using FieldForceWeb.Helper;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Repository.ServiceContracts.Master;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Master
{
    public class RP_CategoryMaster : IRP_CategoryMaster
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_CategoryMaster()
        {
            context = new SqlDbConnection();
        }

        public RP_CategoryMaster(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method

        public List<CategoryMaster> GetCategoryMasterList(CategoryMasterGet categoryMaster, string connectionString)
        {
            DataTable dtCategoryMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCategoryMaster_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCategoryMasterID", categoryMaster.CategoryMasterId);
                parameter.AddParam("@pUserId", categoryMaster.UserId);
                parameter.AddParam("@pParameterString", categoryMaster.ParameterString);
                context.FillDataTable(connectionString, dtCategoryMasterDetails, parameter);
                return dtCategoryMasterDetails.ConvertToList<CategoryMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<CategoryMaster>();
        }

        #endregion

    }
}
