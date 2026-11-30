using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class ReportList
    {
        public long ReportSetupId { get; set; }
        public string ReportType { get; set; }
        public string ReportName { get; set; }
        public string TitleLine1 { get; set; }
        public string TitleLine2 { get; set; }
        public string TitleLine3 { get; set; }
        public string TitleLine4 { get; set; }
        public string APIName { get; set; }
        public string StoreProcedureName { get; set; }
        public string ReportGroupBy { get; set; }
        public string Filter { get; set; }
        public long UserId { get; set; }
        public long SerialNo { get; set; }
        public bool ProductFilter { get; set; }
        public bool IsAppReport { get; set; }
        public string CrystalReportPath { get; set; }
        public string Value1 { get; set; }
        public string Value2 { get; set; }
        public string Value3 { get; set; }
        public string Value4 { get; set; }
        public string Color1 { get; set; }
        public string Color2 { get; set; }
        public string Color3 { get; set; }
        public string Color4 { get; set; }
        public bool AllowPrint { get; set; }
        public Int16 ViewType { get; set;}
        public long RedirectFormId { get; set; }
        public string WebURL { get; set; }
    }


    public class ReportData
    {
        public string TableName { get; set; }
        public long ReferenceId { get; set; }
        public string Column1 { get; set; }
        public string Column2 { get; set; }
        public string Value1 { get; set; }
        public string Value2 { get; set; }
        public string ReportGroupBy { get; set; }
        public string BackReportGroupBy { get; set; }
        public string ParameterString { get; set; }
        public string BackParameterString { get; set; }
        public bool DrillDownFlag { get; set; }
        public bool ReportViewFlag { get; set; }
        public long UserId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string Filter { get; set; }
        public string StoreProcedureName { get; set; }
        public long PopUpScreenFlag { get; set; }
        public string ReportName { get; set; }
        public string FilterParameterString { get; set; } = string.Empty;
        public string Color1 { get; set; }
        public string Color2 { get; set; }
        public long RedirectFormId { get; set; }
        public long RedirectDocumentId { get; set; }
        public Int16 ViewType { get; set; }
        public string Column3 { get; set; }
        public string Value3 { get; set; }
    }

    public class ReportDropDownValue
    {
        public long ReportSetupId { get; set; }
        public string DropDownFieldName { get; set; }
        public string DropDownFieldValue { get; set; }

    }

    public class ReportAPIRequest
    {
        public decimal ReportSetupId { get; set; }
        public string ReportName { get; set; }
        public decimal UserId { get; set; }
        public string ReportType { get; set; }
        public decimal FormId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string ReportGroupBy { get; set; }
        public string ParameterString { get; set; }
        public string Filter { get; set; }    
        public decimal DocumentId { get; set; }
    }

    public class ReportRequest
    {        
        public decimal UserId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string ReportGroupBy { get; set; }
        public string ParameterString { get; set; }
        public string Filter { get; set; }
        public string ReportName { get; set; } 
        public string ImportReportFilePath { get; set; }
        public string ExportReportFilePath { get; set; }
        public string ReportType { get; set; }
        public decimal FormId { get; set; }
        public string ServerName { get; set; }
        public string DatabaseName { get; set; }
        public string UserName { get; set; }
        public string Password { get; set; }
        public decimal DocumentId { get; set; }
        public decimal ReportSetupId { get; set; }
    }

    public class ReportResponse
    {
        public string FileName { get; set; }
        public int status_cd { get; set; }
        public string status_msg { get; set; }

    }
}
