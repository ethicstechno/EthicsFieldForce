using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.DropDown;
using FieldForceWeb.Repository.ServiceContracts.Dropdown;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Dropdown
{
    public class RP_Dropdown : IRP_Dropdown
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Dropdown()
        {
            context = new SqlDbConnection();
        }

        public RP_Dropdown(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method

        public List<DropdownMasterDetails> DropdownMasterDetailsGet(string dropdownName, string parameterString, string connectionString)
        {
            DataTable dtDropdownMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDropdownMasterDetailsGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@dropdownName", dropdownName);
                parameter.AddParam("@pParameterString", parameterString);
                context.FillDataTable(connectionString, dtDropdownMasterDetails, parameter);
                return dtDropdownMasterDetails.ConvertToList<DropdownMasterDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<DropdownMasterDetails>();
        }

        public DataSet GetProductSearchListGet(FixedPayload productSearchList, string connectionString)
        {
            DataSet dsProductSearchDetails = new DataSet();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spProductsearchList_Get";
                parameter.CommandType = CommandType.StoredProcedure;              
                parameter.AddParam("@pUserId", productSearchList.UserId);
                parameter.AddParam("@pParameterString", productSearchList.ParameterString);
                context.FillDataSet(connectionString, dsProductSearchDetails, parameter);
                return dsProductSearchDetails;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new DataSet();
        }

        #endregion
    }
}
