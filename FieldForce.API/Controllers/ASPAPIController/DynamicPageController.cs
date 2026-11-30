using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class DynamicPageController : BaseController
    {
        #region Private Variable

        BLLAPILoginDetails bllAPILoginDetails;
        BLLDynamicPage bllDynamicPage;

        #endregion

        #region Constructor
        public DynamicPageController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllAPILoginDetails = new BLLAPILoginDetails();
            bllDynamicPage = new BLLDynamicPage();
        }
        #endregion

        [HttpPost]
        [Route("api/DynamicPage/GetDynamicPageContent")]
        public List<DynamicPage> GetDynamicPageContent([FromBody] DynamicPage dPage)
        {
            if (dPage == null)
            {
                dPage = new DynamicPage();
            }
            List<DynamicPage> myPageList = new List<DynamicPage>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();

            string[] array = new string[2];
            array[0] = "spDynamicPageMaster_ListAll";
            array[1] = "@pDynamicPageID~" + dPage.DynamicPageId;

            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        DynamicPage oPage = new DynamicPage();
                        oPage.DynamicPageId = Convert.ToInt32(dtData.Rows[i]["DynamicPageId"].ToString());
                        oPage.DynamicPageName = dtData.Rows[i]["DynamicPageName"].ToString();
                        oPage.DynamicPageContent = dtData.Rows[i]["DynamicPageContent"].ToString();
                        myPageList.Add(oPage);
                    }
                }

            }
            return myPageList;
        }


        [HttpPost]
        [Route("api/DynamicPage/GetDynamicScreenMenuList")]
        public List<DynamicScreenMenuList> GetReportList([FromBody] DynamicScreenMenuList DynamicScreenMenuList)
        {
            if (DynamicScreenMenuList == null)
            {
                DynamicScreenMenuList = new DynamicScreenMenuList();
            }
            List<DynamicScreenMenuList> myDynamicScreenMenuList = new List<DynamicScreenMenuList>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[2];

            array[0] = "spDynamicScreen_MenuList";
            array[1] = "@pUserId~" + DynamicScreenMenuList.UserId;


            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        DynamicScreenMenuList oDynamicScreenMenuList = new DynamicScreenMenuList();
                        oDynamicScreenMenuList.DynamicScreenSetupId = Convert.ToInt32(dtData.Rows[i]["DynamicScreenSetupId"].ToString());
                        oDynamicScreenMenuList.DynamicScreenType = dtData.Rows[i]["DynamicScreenType"].ToString();
                        oDynamicScreenMenuList.DynamicScreenName = dtData.Rows[i]["DynamicScreenName"].ToString();
                        oDynamicScreenMenuList.ReportSetupId = Convert.ToInt32(dtData.Rows[i]["ReportSetupId"].ToString());
                        oDynamicScreenMenuList.APIName = dtData.Rows[i]["APIName"].ToString();
                        oDynamicScreenMenuList.StoreProcedureName = dtData.Rows[i]["StoreProcedureName"].ToString();
                        oDynamicScreenMenuList.ControlAPIName = dtData.Rows[i]["ControlAPIName"].ToString();
                        oDynamicScreenMenuList.ControlSPName = dtData.Rows[i]["ControlSPName"].ToString();
                        oDynamicScreenMenuList.InsertUpdateAPIName = dtData.Rows[i]["InsertUpdateAPIName"].ToString();
                        oDynamicScreenMenuList.InsertUpdateSPName = dtData.Rows[i]["InsertUpdateSPName"].ToString();
                        oDynamicScreenMenuList.DeleteAPIName = dtData.Rows[i]["DeleteAPIName"].ToString();
                        oDynamicScreenMenuList.DeleteSPName = dtData.Rows[i]["DeleteSPName"].ToString();
                        oDynamicScreenMenuList.IconFilePath = dtData.Rows[i]["IconFilePath"].ToString();
                        oDynamicScreenMenuList.ReportName = dtData.Rows[i]["ReportName"].ToString();
                        oDynamicScreenMenuList.ReportGroupBy = dtData.Rows[i]["ReportGroupBy"].ToString();
                        oDynamicScreenMenuList.Filter = dtData.Rows[i]["Filter"].ToString();
                        oDynamicScreenMenuList.DateOption = dtData.Rows[i]["DateOption"].ToString();
                        oDynamicScreenMenuList.ParameterString = dtData.Rows[i]["ParameterString"].ToString();
                        myDynamicScreenMenuList.Add(oDynamicScreenMenuList);
                    }
                }

            }
            return myDynamicScreenMenuList;
        }

        [HttpPost]
        [Route("api/DynamicPage/GetDynamicScreenControlList")]
        public List<DynamicScreenControlList> GetDynamicScreenControlList([FromBody] DynamicScreenControlList dynamicScreenControlList)
        {
            if (dynamicScreenControlList == null)
            {
                dynamicScreenControlList = new DynamicScreenControlList();
            }
            List<DynamicScreenControlList> myDynamicScreenControlList = new List<DynamicScreenControlList>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[2];

            array[0] = "spDynamicScreen_ControlList";
            array[1] = "@pUDynamicScreenSetupId~" + dynamicScreenControlList.DynamicScreenSetupId;


            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        DynamicScreenControlList oDynamicScreenControlList = new DynamicScreenControlList();
                        oDynamicScreenControlList.DynamicScreenSetupId = Convert.ToInt32(dtData.Rows[i]["DynamicScreenSetupId"].ToString());
                        oDynamicScreenControlList.ControlName = dtData.Rows[i]["ControlName"].ToString();
                        oDynamicScreenControlList.FieldType = dtData.Rows[i]["FieldType"].ToString();
                        oDynamicScreenControlList.CaptionName = dtData.Rows[i]["CaptionName"].ToString();
                        oDynamicScreenControlList.IsVisible = Convert.ToBoolean(dtData.Rows[i]["IsVisible"].ToString());
                        oDynamicScreenControlList.IsMandatory = Convert.ToBoolean(dtData.Rows[i]["IsMandatory"].ToString());
                        oDynamicScreenControlList.IndexSerialNo = Convert.ToInt32(dtData.Rows[i]["IndexSerialNo"].ToString());
                        oDynamicScreenControlList.DropDownValueAPIName = dtData.Rows[i]["DropDownValueAPIName"].ToString();
                        oDynamicScreenControlList.DropDownValueSPName = dtData.Rows[i]["DropDownValueSPName"].ToString();
                        myDynamicScreenControlList.Add(oDynamicScreenControlList);
                    }
                }

            }
            return myDynamicScreenControlList;
        }

        [HttpPost]
        [Route("api/DynamicPage/DynamicScreenInsertUpdate")]
        public DynamicScreenData DynamicScreenDataAdd([FromBody] DynamicScreenData dynamicScreenData)
        {
            if (dynamicScreenData == null)
            {
                dynamicScreenData = new DynamicScreenData();
                dynamicScreenData.ReturnMessage = "Internal Error - Mismatched Payload type";
                dynamicScreenData.Success = false;
                return dynamicScreenData;
            }
            try
            {
                dynamicScreenData.Date1 = dynamicScreenData.Date1.ToDateConvertYYYYMMDD();
                dynamicScreenData.Date2 = dynamicScreenData.Date2.ToDateConvertYYYYMMDD();
                dynamicScreenData.Date3 = dynamicScreenData.Date3.ToDateConvertYYYYMMDD();
                dynamicScreenData.Date4 = dynamicScreenData.Date4.ToDateConvertYYYYMMDD();

            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            DataAccess da = new DataAccess();
            string[] array = new string[17];

            array[0] = "" + dynamicScreenData.InsertUpdateSPName;
            array[1] = "@pDocumentId~" + dynamicScreenData.DocumentId;
            array[2] = "@pUserId~" + dynamicScreenData.UserId;
            array[3] = "@pDate1~" + dynamicScreenData.Date1.ToDateYYYYMMDD();
            array[4] = "@pDate2~" + dynamicScreenData.Date2.ToDateYYYYMMDD();
            array[5] = "@pDate3~" + dynamicScreenData.Date3.ToDateYYYYMMDD();
            array[5] = "@pDate4~" + dynamicScreenData.Date4.ToDateYYYYMMDD();
            array[6] = "@pDropDown1~" + dynamicScreenData.DropDownValue1;
            array[7] = "@pDropDown2~" + dynamicScreenData.DropDownValue2;
            array[8] = "@pDropDown3~" + dynamicScreenData.DropDownValue3;
            array[8] = "@pDropDown4~" + dynamicScreenData.DropDownValue4;
            array[9] = "@pText1~" + dynamicScreenData.Text1;
            array[10] = "@pText2~" + dynamicScreenData.Text2;
            array[11] = "@pText3~" + dynamicScreenData.Text3;
            array[11] = "@pText4~" + dynamicScreenData.Text4;
            array[12] = "@pNumeric1~" + dynamicScreenData.Numeric1;
            array[13] = "@pNumeric2~" + dynamicScreenData.Numeric2;
            array[14] = "@pNumeric3" + dynamicScreenData.Numeric3;
            array[14] = "@pNumeric4" + dynamicScreenData.Numeric4;
            array[15] = "@pRemarks~" + dynamicScreenData.Remarks;
            array[16] = "@pFilePath~DynamicScreenFiles/" + dynamicScreenData.FilePath;


            string result = da.ExcNonQuery(ref array, true);

            if (result.Length > 0)
            {
                if (result.Contains("S :"))
                {
                    dynamicScreenData.DocumentId = Convert.ToInt32(array[1]);
                    dynamicScreenData.Success = true;
                    dynamicScreenData.ReturnMessage = "Entry Added Succesfully.";
                    dynamicScreenData.FilePath = "";
                }
                else
                {
                    dynamicScreenData.Success = false;
                    dynamicScreenData.ReturnMessage = result.ToString();
                    dynamicScreenData.FilePath = "";
                }
            }
            return dynamicScreenData;
        }

        [HttpPost]
        [Route("api/DynamicPage/DynamicScreenDelete")]
        public DynamicScreenData DynamicScreenDataDelete([FromBody] DynamicScreenData dynamicScreenData)
        {
            if (dynamicScreenData == null)
            {
                dynamicScreenData = new DynamicScreenData();
            }
            DataAccess da = new DataAccess();
            string[] array = new string[4];
            array[0] = "" + dynamicScreenData.DeleteSPName;
            array[1] = "@pDocumentId~" + dynamicScreenData.DocumentId;
            array[2] = "@pUserId~" + dynamicScreenData.UserId;
            array[3] = "@pRemarks~" + dynamicScreenData.Remarks;
            string result = da.ExcNonQuery(ref array, false);
            if (result.Length > 0)
            {
                if (result.Contains("S :"))
                {
                    dynamicScreenData.Success = true;
                    dynamicScreenData.ReturnMessage = "Entry Deleted Succesfully.";
                    dynamicScreenData.FilePath = "";
                }
                else
                {
                    dynamicScreenData.Success = false;
                    dynamicScreenData.ReturnMessage = result.ToString();
                    dynamicScreenData.FilePath = "";
                }
            }
            return dynamicScreenData;
        }

        [HttpPost]
        [Route("api/DynamicPage/GetDropDownValue")]
        public List<DynamicScreenDropDown> GetDropDownValue([FromBody] DynamicScreenDropDown dynamicScreenDropDown)
        {
            if (dynamicScreenDropDown == null)
            {
                dynamicScreenDropDown = new DynamicScreenDropDown();
            }
            List<DynamicScreenDropDown> myDropDownValue = new List<DynamicScreenDropDown>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[3];

            array[0] = "" + dynamicScreenDropDown.DropDownValueSPName;
            array[1] = "@pDynamicScreenSetupId~" + dynamicScreenDropDown.DynamicScreenSetupId;
            array[2] = "@pDropDownFieldName~" + dynamicScreenDropDown.DropDownFieldName;


            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        DynamicScreenDropDown oDropDownValue = new DynamicScreenDropDown();
                        oDropDownValue.DynamicScreenSetupId = Convert.ToInt32(dtData.Rows[i]["DynamicScreenSetupId"].ToString());
                        oDropDownValue.DropDownFieldName = dtData.Rows[i]["DropDownFieldName"].ToString();
                        oDropDownValue.DropDownFieldValueId = Convert.ToInt32(dtData.Rows[i]["DropDownFieldValueId"].ToString());
                        oDropDownValue.DropDownFieldValue = dtData.Rows[i]["DropDownFieldValue"].ToString();
                        myDropDownValue.Add(oDropDownValue);
                    }
                }

            }
            return myDropDownValue;
        }

        [HttpPost]
        [Route("api/DynamicPage/PaymentFollowUpInsertUpdate")]
        public PaymentFollowup TourPlanAdd([FromBody] PaymentFollowup paymentFollowup)
        {
            if (paymentFollowup == null)
            {
                paymentFollowup = new PaymentFollowup();
                paymentFollowup.ReturnMessage = "Internal Error - Mismatched Payload type";
                paymentFollowup.Success = false;
                return paymentFollowup;
            }

            try
            {
                paymentFollowup.FollowUpDate = paymentFollowup.FollowUpDate.ToDateConvertYYYYMMDD();
                paymentFollowup.ExpectedDate1 = paymentFollowup.ExpectedDate1.ToDateConvertYYYYMMDD();
                paymentFollowup.ExpectedDate2 = paymentFollowup.ExpectedDate2.ToDateConvertYYYYMMDD();
                paymentFollowup.ExpectedDate3 = paymentFollowup.ExpectedDate3.ToDateConvertYYYYMMDD();
                paymentFollowup.ExpectedDate4 = paymentFollowup.ExpectedDate4.ToDateConvertYYYYMMDD();                
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            DataAccess da = new DataAccess();
            string[] array = new string[15];

            array[0] = "spPaymentFollowUp_InsertUpdate";
            array[1] = "@pPaymentFollowUpId~" + paymentFollowup.PaymentFollowUpId;
            array[2] = "@pUserId~" + paymentFollowup.UserId;
            array[3] = "@pFollowUpDate~" + paymentFollowup.FollowUpDate.ToDateYYYYMMDD();
            array[4] = "@pTableName~" + paymentFollowup.TableName;
            array[5] = "@pReferenceId~" + paymentFollowup.ReferenceId;
            array[6] = "@pExpectedDate1~" + paymentFollowup.ExpectedDate1.ToDateYYYYMMDD();
            array[7] = "@pExpectedAmount1~" + paymentFollowup.ExpectedAmount1;
            array[8] = "@pExpectedDate2~" + paymentFollowup.ExpectedDate2.ToDateYYYYMMDD();
            array[9] = "@pExpectedAmount2~" + paymentFollowup.ExpectedAmount2;
            array[10] = "@pExpectedDate3~" + paymentFollowup.ExpectedDate3.ToDateYYYYMMDD();
            array[11] = "@pExpectedAmount3~" + paymentFollowup.ExpectedAmount3;
            array[12] = "@pExpectedDate4~" + paymentFollowup.ExpectedDate4.ToDateYYYYMMDD();
            array[13] = "@pExpectedAmount4~" + paymentFollowup.ExpectedAmount4;
            array[14] = "@pRemarks~" + paymentFollowup.Remarks;


            string result = da.ExcNonQuery(ref array, false);

            if (result.Length > 0)
            {
                if (result.Contains("S :"))
                {
                    paymentFollowup.Success = true;
                    paymentFollowup.ReturnMessage = "Entry add or update successfully!";

                }
                else
                {
                    paymentFollowup.Success = false;
                    paymentFollowup.ReturnMessage = result;

                }
            }
            return paymentFollowup;
        }

        [HttpPost]
        [Route("api/DynamicPage/PaymentFollowUpGet")]
        public List<PaymentFollowup> GetPaymentFollowup([FromBody] PaymentFollowup paymentFollowup)
        {
            if (paymentFollowup == null)
            {
                paymentFollowup = new PaymentFollowup();
            }
            List<PaymentFollowup> myPaymentFollowupList = new List<PaymentFollowup>();

            DataAccess da = new DataAccess();
            DataTable dtData = new DataTable();
            string[] array = new string[5];

            array[0] = "spPaymentFollowUp_ListAll";
            array[1] = "@pPaymentFollowUpId~" + paymentFollowup.PaymentFollowUpId;
            array[2] = "@pUserId~" + paymentFollowup.UserId;
            array[3] = "@pTableName~" + paymentFollowup.TableName;
            array[4] = "@pReferenceId~" + paymentFollowup.ReferenceId;


            dtData = da.getListAllData(array);

            if (dtData != null)
            {
                if (dtData.Rows.Count > 0)
                {
                    for (int i = 0; i < dtData.Rows.Count; i++)
                    {
                        PaymentFollowup oPaymentFollowup = new PaymentFollowup();
                        oPaymentFollowup.PaymentFollowUpId = Convert.ToInt32(dtData.Rows[i]["PaymentFollowUpId"].ToString());
                        oPaymentFollowup.UserId = Convert.ToInt32(dtData.Rows[i]["UserId"].ToString());
                        oPaymentFollowup.TableName = dtData.Rows[i]["TableName"].ToString();
                        oPaymentFollowup.ReferenceId = Convert.ToInt32(dtData.Rows[i]["ReferenceId"].ToString());
                        oPaymentFollowup.FollowUpDate = dtData.Rows[i]["FollowUpDate"].ToString().ToDateYYYYMMDD();
                        oPaymentFollowup.ExpectedDate1 = dtData.Rows[i]["ExpectedDate1"].ToString().ToDateYYYYMMDD();
                        oPaymentFollowup.ExpectedAmount1 = float.Parse(dtData.Rows[i]["ExpectedAmount1"].ToString());
                        oPaymentFollowup.ExpectedDate2 = dtData.Rows[i]["ExpectedDate2"].ToString().ToDateYYYYMMDD();
                        oPaymentFollowup.ExpectedAmount2 = float.Parse(dtData.Rows[i]["ExpectedAmount2"].ToString());
                        oPaymentFollowup.ExpectedDate3 = dtData.Rows[i]["ExpectedDate3"].ToString().ToDateYYYYMMDD();
                        oPaymentFollowup.ExpectedAmount3 = float.Parse(dtData.Rows[i]["ExpectedAmount3"].ToString());
                        oPaymentFollowup.ExpectedDate4 = dtData.Rows[i]["ExpectedDate4"].ToString().ToDateYYYYMMDD();
                        oPaymentFollowup.ExpectedAmount4 = float.Parse(dtData.Rows[i]["ExpectedAmount4"].ToString());
                        oPaymentFollowup.Remarks = dtData.Rows[i]["Remarks"].ToString();
                        myPaymentFollowupList.Add(oPaymentFollowup);
                    }
                }

            }
            return myPaymentFollowupList;
        }

        [HttpPost]
        [Route("api/DynamicPage/GetMoreOptionMenuList")]
        public List<MoreOptionMenuList> GetMoreOptionMenuList([FromBody] FixedUserId useridPayload)
        {
            if (useridPayload == null)
            {
                useridPayload = new FixedUserId();
            }
            List<MoreOptionMenuList> myAccountMasterList = new List<MoreOptionMenuList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(useridPayload);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/DynamicPage/GetMoreOptionMenuList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var result = bllDynamicPage.GetMoreOptionMenuList(useridPayload);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<MoreOptionMenuList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<MoreOptionMenuList>());
        }

    }
}
