using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Common
{
    public class Dashboard
    {
        public decimal UserID { get; set; }
        public string grant_type { get; set; }
        public string refresh_token { get; set; }
        public string client_id { get; set; }
        public string client_secret { get; set; }
        public decimal RoleId { get; set; }

    }

    public class LoginSuccess
    {
        public string access_token { get; set; }
        public string token_type { get; set; }
        public int expires_in { get; set; }
        public string UserMasterId { get; set; }
        public decimal UserID { get; set; }
        public decimal RoleId { get; set; }
    }
    public class PassId
    {
        public decimal ID { get; set; } = 0;
    }

    public class DashboardList : FixedPayload
    {
        public decimal DashboardSettingId { get; set; }
        public string FormIds { get; set; }
        public decimal FormId { get; set; }
        public string SPName { get; set; }
        public string TitleName { get; set; }
        public bool DrillDown { get; set; }
        public string DrillDownSPName { get; set; }
        public bool IsURL { get; set; }
        public string URLs { get; set; }
        public string URLIconPath { get; set; }
        public bool IsWidget { get; set; }
        public int ChartType { get; set; }
        public bool IsActive { get; set; }
        public int CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public int UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public int Deleteby { get; set; }
        public string DeleteDateTime { get; set; }
        //public string UserId { get; set; }
        public string ObjectRecord { get; set; }
        public string Label1 { get; set; }
        public string Value1 { get; set; }
        public string Label2 { get; set; }
        public string Value2 { get; set; }
        public string Label3 { get; set; }
        public string Value3 { get; set; }
        public string domainUrl { get; set; }
        public Int16 SingleChartLine { get; set; }
        public string Filter { get; set; }
        public string ReportGroupBy { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string FilterDashboard { get; set; }
        public string FilterParameterString { get; set; }
        public decimal Result { get; set; }
        public string reportTitle { get; set; }
        public int isFromDynamicReport { get; set; }
        public string ReportDetails { get; set; }
    }

    public class Company
    {
        public decimal CompanyMasterId { get; set; }
        public string CompanyName { get; set; }
        public bool IsActive { get; set; }
      
    }
    public class Branch
    {
        public decimal BranchMasterId { get; set; }
        public string BranchName { get; set; }
        public bool IsActive { get; set; }      
    }
    public class Division
    {
        public decimal DivisionMasterId { get; set; }
        public string DivisionName { get; set; }
        public bool IsActive { get; set; }
        
    }
}
