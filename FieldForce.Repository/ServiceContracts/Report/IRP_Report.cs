using FieldForceWeb.Model.Report;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Report
{
    public interface IRP_Report
    {
        public List<ReportMaster> GetReport(string type, string connectionString);
        public List<ReportDetails> GetReportDetails(string type, string connectionString);
        public DataTable GetReportDataTable(string spname, string parameterString, decimal userId, string connectionString);
        public List<ReportMaster> GetReportUpdate(string type, string connectionString);
        public List<ReportDetails> GetReportUpdateParameterDetails(string type, string connectionString);
        public decimal ReportEdit(string spname, string tableName, string id, string criteria, decimal userMasterID, string connectionString);
        public DataTable ReportUpdateView(string spname, string tableName, string id, decimal userMasterID, string connectionString);
        public List<ReportSetupWiseName> CrystralReportNameGet(decimal reportSetupId, string connectionString);
    }
}