using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Repository.ServiceContracts.Common;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Common
{
    public class RP_Common : IRP_Common
    {

        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_Common()
        {
            context = new SqlDbConnection();
        }

        public RP_Common(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method

        public NoOfCountRecordModel NoOfRecordCountGet(string tableName, decimal dropdownMasterId, string AccountIdentification, string connectionString)
        {
            DataTable dtTemplateMaster = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spNoOfRecordCountGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@tableName", tableName);
                parameter.AddParam("@dropdownMasterId", dropdownMasterId);
                parameter.AddParam("@accountIdentification", AccountIdentification);
                context.FillDataTable(connectionString, dtTemplateMaster, parameter);
                return dtTemplateMaster.ConvertToModel<NoOfCountRecordModel>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new NoOfCountRecordModel();
        }

        #endregion

    }
}
