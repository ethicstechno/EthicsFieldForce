using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.ProjectMaster;
using System;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Dashboard
{
    public interface IRP_Dashboard
    {
        public DataTable GetAdminDashboard(DashboardList model, string connectionString);
        public DataSet ExecuteQuerywithDataset(string sqlQuery, NameValueCollection paramters, string connectionString);
        public DataSet ExecuteCommandwithDataset(string sqlQuery, string connectionString);       
        public DataTable GetDashboardDrillDown(DashboardList model, string connectionString);
        public DataTable ExecuteQuery(string sqlQuery, NameValueCollection paramters, string connectionString);
        List<CompanyMasterList> SearchbyCompany(CompanyMasterGet myCompanyMasterList, string connectionString);
        List<BranchMasterList> SearchbyBranch(BranchMasterGet BranchMasterList, string connectionString);
        List<DivisionMasterList> SearchbyDivision(DivisionMasterGet DivisionMasterList, string connectionString);
        FormIDWise GetDefaultDashboard(long loginUserId, string connectionString);
    }
}
