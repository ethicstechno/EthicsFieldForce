using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class DynamicPage
    {
        public int DynamicPageId { get; set; }
        public string DynamicPageName { get; set; }
        public string DynamicPageContent { get; set; }
        public string ReportName { get; set; }
    }

    public class DynamicScreenMenuList
    {
        public int DynamicScreenSetupId { get; set; }
        public string DynamicScreenType { get; set; }
        public string DynamicScreenName { get; set; }
        public int ReportSetupId { get; set; }
        public string APIName { get; set; }
        public string StoreProcedureName { get; set; }
        public string ControlAPIName { get; set; }
        public string ControlSPName { get; set; }
        public string InsertUpdateAPIName { get; set; }
        public string InsertUpdateSPName { get; set; }
        public string DeleteAPIName { get; set; }
        public string DeleteSPName { get; set; }
        public string IconFilePath { get; set; }
        public string ReportName { get; set; }
        public string ReportGroupBy { get; set; }
        public string Filter { get; set; }
        public string DateOption { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public int UserId { get; set; }
        public string ParameterString { get; set; }


    }

    public class DynamicScreenControlList
    {
        public int DynamicScreenSetupId { get; set; }
        public string ControlName { get; set; }
        public string FieldType { get; set; }
        public string CaptionName { get; set; }
        public bool IsVisible { get; set; }
        public bool IsMandatory { get; set; }
        public int IndexSerialNo { get; set; }
        public string DropDownValueAPIName { get; set; }
        public string DropDownValueSPName { get; set; }
        public int UserId { get; set; }
        public string ReportName { get; set; }

    }

    public class DynamicScreenData : ResponseMessage
    {
        public int DocumentId { get; set; }
        public string Date1 { get; set; }
        public string Date2 { get; set; }
        public string Date3 { get; set; }
        public string Date4 { get; set; }
        public int DropDown1 { get; set; }
        public int DropDown2 { get; set; }
        public int DropDown3 { get; set; }
        public int DropDown4 { get; set; }
        public string DropDownValue1 { get; set; }
        public string DropDownValue2 { get; set; }
        public string DropDownValue3 { get; set; }
        public string DropDownValue4 { get; set; }
        public string Text1 { get; set; }
        public string Text2 { get; set; }
        public string Text3 { get; set; }
        public string Text4 { get; set; }
        public float Numeric1 { get; set; }
        public float Numeric2 { get; set; }
        public float Numeric3 { get; set; }
        public float Numeric4 { get; set; }
        public string Remarks { get; set; }
        public string FilePath { get; set; }        
        public int UserId { get; set; }
        public int ReportSetupId { get; set; }
        public string FromDate { get; set; }
        public string ToDate { get; set; }
        public string Filter { get; set; }
        public string ParameterString { get; set; }
        public string InsertUpdateSPName { get; set; }
        public string DeleteSPName { get; set; }
        public string ReportName { get; set; }
    }

    public class DynamicScreenDropDown
    {
        public int DynamicScreenSetupId { get; set; }
        public string DropDownFieldName { get; set; }
        public int DropDownFieldValueId { get; set; }
        public string DropDownFieldValue { get; set; }
        public string DropDownValueAPIName { get; set; }
        public string DropDownValueSPName { get; set; }

    }




    public class PaymentFollowup : ResponseMessage
    {
        public int PaymentFollowUpId { get; set; }
        public int UserId { get; set; }
        public string FollowUpDate { get; set; }
        public string TableName { get; set; }
        public int ReferenceId { get; set; }
        public string ExpectedDate1 { get; set; }
        public float ExpectedAmount1 { get; set; }
        public string ExpectedDate2 { get; set; }
        public float ExpectedAmount2 { get; set; }
        public string ExpectedDate3 { get; set; }
        public float ExpectedAmount3 { get; set; }
        public string ExpectedDate4 { get; set; }
        public float ExpectedAmount4 { get; set; }
        public string Remarks { get; set; }
        public bool IsActive { get; set; }
        public int CommandId { get; set; }
        public int CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public int UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public int Deleteby { get; set; }
        public string DeleteDateTime { get; set; }
        public string ReportName { get; set; }
    }

    public class FixedUserId
    {
        public long UserId { get; set; }
    }

    public class MoreOptionMenuList
    {
        public long FormId { get; set; }
        public string FormName { get; set; }
        public bool AllowRights { get; set; }
        public string IconPath { get; set; }
        public bool AllowPrint { get; set; }
        public string ReportName { get; set; }
    }
    public class NotificationRequest
    {
        public string Token { get; set; }
        public string Title { get; set; }
        public string Body { get; set; }
    }
}
