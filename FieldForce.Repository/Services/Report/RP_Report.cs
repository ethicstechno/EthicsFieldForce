using FieldForceWeb.Helper;
using FieldForceWeb.Model.Report;
using FieldForceWeb.Repository.ServiceContracts.Report;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Report
{
    public class RP_Report : IRP_Report
    {
        #region Private Members

        private readonly SqlDbConnection context;
        #endregion

        #region Constructors

        public RP_Report()
        {
            context = new SqlDbConnection();
        }
        public RP_Report(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Methods

        public DataTable GetReportDataTable(string spname, string parameterString, decimal userId, string connectionString)
        {
            DataTable dtReport = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = spname;
                parameter.CommandType = CommandType.StoredProcedure;
                if (!string.IsNullOrEmpty(parameterString))
                {
                    parameter.AddParam("@pParameterString", parameterString ?? "%", DbType.String);
                }
                parameter.AddParam("@pUserId", userId, DbType.Decimal);
                context.FillDataTable(connectionString, dtReport, parameter);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                throw;
            }
            return dtReport;
        }

        public List<ReportMaster> GetReport(string type, string connectionString)
        {
            try
            {
                DataTable dtReport = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spReportGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@type", type ?? "%", DbType.String);
                context.FillDataTable(connectionString, dtReport, parameter);
                return dtReport.ConvertToList<ReportMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<ReportMaster>();
        }

        public List<ReportDetails> GetReportDetails(string type, string connectionString)
        {
            try
            {
                DataTable dtReportDetails = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spReportParameterDetailsByReportGET";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@type", type, DbType.String);
                context.FillDataTable(connectionString, dtReportDetails, parameter);
                return dtReportDetails.ConvertToList<ReportDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<ReportDetails>();
        }


        public List<ReportMaster> GetReportUpdate(string type, string connectionString)
        {
            try
            {
                DataTable dtReport = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spReportUpdateGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@type", type ?? "%", DbType.String);
                context.FillDataTable(connectionString, dtReport, parameter);
                return dtReport.ConvertToList<ReportMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<ReportMaster>();
        }

        public List<ReportDetails> GetReportUpdateParameterDetails(string type, string connectionString)
        {
            try
            {
                DataTable dtReportDetails = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spReportUpdateParameterGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@type", type, DbType.String);
                context.FillDataTable(connectionString, dtReportDetails, parameter);
                return dtReportDetails.ConvertToList<ReportDetails>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<ReportDetails>();
        }

        public decimal ReportEdit(string spname, string tableName, string id, string criteria, decimal userMasterID, string connectionString)
        {
            DataTable dtReport = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = spname;
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@tablename", tableName);
                parameter.AddParam("@uniquekey", id);
                parameter.AddParam("@userMasterId", userMasterID, DbType.Decimal);
                if (!string.IsNullOrEmpty(criteria))
                {
                    parameter.AddParam("@criteria", criteria ?? "%", DbType.String);
                }
                context.ExecuteNonQuery(connectionString, parameter);
                return 1;

            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                throw;
                return 0;
            }
            return 0;
        }

        public DataTable ReportUpdateView(string spname, string tableName, string id, decimal userMasterID, string connectionString)
        {
            DataTable dtReport = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = spname;
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@tablename", tableName);
                parameter.AddParam("@uniquekey", id);
                parameter.AddParam("@userMasterId", userMasterID, DbType.Decimal);
                context.FillDataTable(connectionString, dtReport, parameter);
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                throw;
            }
            return dtReport;
        }

        public List<ReportSetupWiseName> CrystralReportNameGet(decimal reportSetupId, string connectionString)
        {
            DataTable dtReportName = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spReportSetupWiseNameGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pReportSetupId", reportSetupId);
                context.FillDataTable(connectionString, dtReportName, parameter);
                return dtReportName.ConvertToList<ReportSetupWiseName>();
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                throw;
            }
            return new List<ReportSetupWiseName>();
        }

        #endregion
    }
}
