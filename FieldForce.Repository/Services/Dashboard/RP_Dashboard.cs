using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.ProjectMaster;
using FieldForceWeb.Repository.ServiceContracts.Dashboard;
using FieldForceWeb.Repository.Services.Dashboard;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.Dashboard
{
    public class RP_Dashboard : IRP_Dashboard
    {
        #region Private Variable
        SqlDbConnection context;
        #endregion

        #region Constructor
        public RP_Dashboard()
        {
            context = new SqlDbConnection();
        }
        public RP_Dashboard(SqlDbConnection _context)
        {
            context = _context;
        }
        #endregion

        #region Public Method

        public DataTable GetAdminDashboard(DashboardList model, string connectionString)
        {
            DataTable dtDashboardList = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDashboardSettingGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pUserId", model.UserId);
                parameter.AddParam("@pFilter", model.FilterDashboard);
                parameter.AddParam("@pParameterString", model.ParameterString);
                parameter.AddParam("@pFormId", model.FormId);
                parameter.AddParam("@pFilterParameterString", model.FilterParameterString);
                context.FillDataTable(connectionString, dtDashboardList, parameter);
                return dtDashboardList;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e); 
            }
            return dtDashboardList;
        }
        public DataSet ExecuteQuerywithDataset(string sqlQuery, NameValueCollection paramters, string connectionString)
        {
            DataSet dtQueryResult = new DataSet();
            Parameter parameter = new Parameter();
            parameter.CommandText = sqlQuery;
            parameter.CommandType = CommandType.StoredProcedure;
            if (paramters?.Count > 0)
            {
                foreach (string sqlParameter in paramters)
                {
                    parameter.AddParam(sqlParameter, paramters[sqlParameter]);
                }

            }
            context.FillDataSet(connectionString, dtQueryResult, parameter);
            return dtQueryResult;
        }

        public DataSet ExecuteCommandwithDataset(string sqlQuery, string connectionString)
        {
            DataSet dtQueryResult = new DataSet();
            DataTable dtQueryResult1 = new DataTable();

            SqlDataAdapter adp = new SqlDataAdapter();
            using (SqlConnection conn = new SqlConnection(connectionString))
            {
                using (SqlCommand cmd = new SqlCommand(sqlQuery, conn))
                {
                    cmd.CommandType = CommandType.Text;
                    try
                    {
                        conn.Open();
                        // Execute the SQL query
                        // cmd.ExecuteReader();
                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            dtQueryResult1.Load(reader);
                        }
                        dtQueryResult.Tables.Add(dtQueryResult1);
                        //adp.SelectCommand = cmd;
                        //adp.Fill(dtQueryResult);                        
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine("Error: " + ex.Message);
                    }
                }
            }
            return dtQueryResult;
        }

        public DataTable GetDashboardDrillDown(DashboardList model, string connectionString)
        {
            DataTable dtDashboardList = new DataTable();
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDashboardDrillDownSettingGet";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDashboardSettingId", model.DashboardSettingId);
                parameter.AddParam("@pUserId", model.UserId);
                parameter.AddParam("@pParameterString", model.ParameterString);
                context.FillDataTable(connectionString, dtDashboardList, parameter);
                return dtDashboardList;
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return dtDashboardList;
        }
        public DataTable ExecuteQuery(string sqlQuery, NameValueCollection paramters, string connectionString)
        {
            DataTable dtQueryResult = new DataTable();
            Parameter parameter = new Parameter();
            parameter.CommandText = sqlQuery;
            parameter.CommandType = CommandType.StoredProcedure;
            if (paramters?.Count > 0)
            {
                foreach (string sqlParameter in paramters)
                {
                    parameter.AddParam(sqlParameter, paramters[sqlParameter]);
                }

            }
            context.FillDataTable(connectionString, dtQueryResult, parameter);
            return dtQueryResult;
        }

        public List<CompanyMasterList> SearchbyCompany(CompanyMasterGet myCompanyMasterList, string connectionString)
        {
            try
            {
                DataTable dtCompanySearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCompanyMasterList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCompanyMasterId", 0);
                parameter.AddParam("@pUserId", myCompanyMasterList.UserId);
                parameter.AddParam("@pParameterString", myCompanyMasterList.ParameterString);
                context.FillDataTable(connectionString, dtCompanySearch, parameter);
                return dtCompanySearch.ConvertToList<CompanyMasterList>();
            }
            catch (Exception)
            {
                throw;
            }
        }

        public List<BranchMasterList> SearchbyBranch(BranchMasterGet BranchMasterList, string connectionString)
        {
            try
            {
                DataTable dtBranchSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spBranchMasterList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pBranchMasterId", 0);
                parameter.AddParam("@pUserId", BranchMasterList.UserId);
                parameter.AddParam("@pParameterString", BranchMasterList.ParameterString);
                context.FillDataTable(connectionString, dtBranchSearch, parameter);
                return dtBranchSearch.ConvertToList<BranchMasterList>();
            }
            catch (Exception)
            {
                throw;
            }
        }

        public List<DivisionMasterList> SearchbyDivision(DivisionMasterGet DivisionMasterList, string connectionString)
        {
            try
            {
                DataTable dtDivisionSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDivisionMasterList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDivisionMasterId", 0);
                parameter.AddParam("@pUserId", DivisionMasterList.UserId);
                parameter.AddParam("@pParameterString", DivisionMasterList.ParameterString);
                context.FillDataTable(connectionString, dtDivisionSearch, parameter);
                return dtDivisionSearch.ConvertToList<DivisionMasterList>();
            }
            catch (Exception)
            {
                throw;
            }
        }

        public FormIDWise GetDefaultDashboard(long loginUserId, string connectionString)
        {
            try
            {
                DataTable dtDivisionSearch = new DataTable();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDefaultDashboard_Get";
                parameter.CommandType = CommandType.StoredProcedure;               
                parameter.AddParam("@pLoginUserId", loginUserId);                
                context.FillDataTable(connectionString, dtDivisionSearch, parameter);
                return dtDivisionSearch.ConvertToModel<FormIDWise>();
            }
            catch (Exception)
            {
                throw;
            }
        }
        #endregion
    }
}
