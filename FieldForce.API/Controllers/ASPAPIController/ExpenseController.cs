using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Model.ProjectMaster;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Net;
using ControlMode = FieldForceWeb.Model.ASPAPIController.ControlMode;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;
using VehicleType = FieldForceWeb.Model.ASPAPIController.VehicleType;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class ExpenseController : BaseController
    {
        #region Private Variable

        BLLExpense bllExpense;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion
        #region Constructor
        public ExpenseController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {
            Helpers.hostingEnvironment = hostingEnvironment;
            bllExpense = new BLLExpense();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        [HttpPost]
        [Route("api/Expense/ExpenseInsertUpdate")]
        public ExpenseInsertupdate ExpenseInsertUpdate([FromBody] ExpenseInsertupdate expense)
        {
            if (expense == null)
            {
                expense = new ExpenseInsertupdate();
                expense.ReturnMessage = "Internal Error - Mismatched Payload type";
                expense.Success = false;
                return expense;
            }
            Expense myExpenseList = new Expense();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/ExpenseInsertUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                expense.ExpenseDate = expense.ExpenseDate.ToDateConvertYYYYMMDD();

                StatusCode result = bllExpense.ExpenseInsertUpdate(expense);
                if (result != null && result.Data != null)
                {
                    return (result.Data as ExpenseInsertupdate);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return expense;
        }

        [HttpPost]
        [Route("api/Expense/ExpenseDelete")]
        public ExpenseListDelete ExpenseDelete([FromBody] ExpenseListDelete expense)
        {
            if (expense == null)
            {
                expense = new ExpenseListDelete();
            }
            //DataAccess da = new DataAccess();
            //string[] array = new string[4];
            //array[0] = "spExpense_Delete";
            //array[1] = "@pExpenseId~" + expense.ExpenseId;
            //array[2] = "@pUserId~" + expense.UserId;
            //array[3] = "@pRemarks~" + expense.Remarks;
            //string result = da.ExcNonQuery(ref array, false);
            //if (result.Length > 0)
            //{
            //    if (result.Contains("S :"))
            //    {
            //        expense.Success = true;
            //        expense.ReturnMessage = "Expense Deleted Succesfully.";
            //        expense.DocumentPath = "";
            //    }
            //    else
            //    {
            //        expense.Success = false;
            //        expense.ReturnMessage = result.ToString();
            //        expense.DocumentPath = "";
            //    }
            //}
            //return expense;

            Expense myExpenseList = new Expense();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/ExpenseDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllExpense.ExpenseDelete(expense);
                if (result != null && result.Data != null)
                {
                    return (result.Data as ExpenseListDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return expense;
        }
                
        [HttpPost]
        [Route("api/Expense/GetExpenseFromTripList")]
        public List<TripExpense> GetExpenseFromTripList([FromBody] TripExpenseGet expense)
        {
            if (expense == null)
            {
                expense = new TripExpenseGet();
            }
            //List<TripExpense> myTripExpenseList = new List<TripExpense>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[9];
            //array[0] = "spUserCategoryGrade_GetTripList";
            //array[1] = "@pUserId~" + expense.UserId;
            //array[2] = "@pCityCategoryId~" + expense.CityCategoryId;
            //array[3] = "@pExpenseTypeId~" + expense.ExpenseTypeId;
            //array[4] = "@pControlModeId~" + expense.ControlModeId;
            //array[5] = "@pVehicleTypeId~" + expense.VehicleTypeId;
            //array[6] = "@pStartDate~" + expense.StartDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
            //array[7] = "@pEndDate~" + expense.EndDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
            //array[8] = "@pCityId~" + expense.CityId;
            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            TripExpense oTripExpense = new TripExpense();
            //            oTripExpense.TotalTrips = dtData.Rows[i]["TotalTrips"].ToString();
            //            oTripExpense.MapKm = float.Parse(dtData.Rows[i]["MapKm"].ToString());
            //            oTripExpense.ActualKm = float.Parse(dtData.Rows[i]["ActualKm"].ToString());
            //            oTripExpense.TotalTripKM = float.Parse(dtData.Rows[i]["TotalKM"].ToString());
            //            oTripExpense.Limit = float.Parse(dtData.Rows[i]["Limit"].ToString());
            //            oTripExpense.TotalLimit = float.Parse(dtData.Rows[i]["TotalLimit"].ToString());

            //            oTripExpense.EligibleAmount = float.Parse(dtData.Rows[i]["EligibleAmount"].ToString());
            //            oTripExpense.ExpenseAmount = float.Parse(dtData.Rows[i]["ExpenseAmount"].ToString());

            //            myTripExpenseList.Add(oTripExpense);
            //        }
            //    }

            //}
            //return myTripExpenseList;

            List<TripExpense> myTripExpenseList = new List<TripExpense>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetExpenseFromTripList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                expense.StartDate = expense.StartDate.ToDateConvertYYYYMMDD();
                expense.EndDate = expense.EndDate.ToDateConvertYYYYMMDD();
                var result = bllExpense.GetExpenseFromTripList(expense);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<TripExpense>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<TripExpense>());
        }

        [HttpPost]
        [Route("api/Expense/GetExpenseLimit")]
        public List<TripExpense> GetExpenseLimit([FromBody] TripExpenseLimitGet expense)
        {
            if (expense == null)
            {
                expense = new TripExpenseLimitGet();
            }
            //List<TripExpense> myTripExpenseList = new List<TripExpense>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[8];
            //array[0] = "spUserCategoryGrade_GetLimit";
            //array[1] = "@pUserId~" + expense.UserId;
            //array[2] = "@pCityId~" + expense.CityId;
            //array[3] = "@pCityCategoryId~" + expense.CityCategoryId;
            //array[4] = "@pExpenseTypeId~" + expense.ExpenseTypeId;
            //array[5] = "@pControlModeId~" + expense.ControlModeId;
            //array[6] = "@pVehicleTypeId~" + expense.VehicleTypeId;
            //array[7] = "@pExpenseDate~" + expense.ExpenseDate.ToDateYYYYMMDD();

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            TripExpense oTripExpense = new TripExpense();

            //            oTripExpense.TotalTrips = dtData.Rows[i]["TotalTrips"].ToString();
            //            oTripExpense.MapKm = float.Parse(dtData.Rows[i]["MapKm"].ToString());
            //            oTripExpense.ActualKm = float.Parse(dtData.Rows[i]["ActualKm"].ToString());

            //            oTripExpense.EligibleAmount = float.Parse(dtData.Rows[i]["EligibleAmount"].ToString());
            //            oTripExpense.ExpenseAmount = float.Parse(dtData.Rows[i]["ExpenseAmount"].ToString());
            //            myTripExpenseList.Add(oTripExpense);
            //        }
            //    }

            //}
            //return myTripExpenseList;
            List<TripExpense> myTripExpenseList = new List<TripExpense>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetExpenseLimit");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                expense.ExpenseDate = expense.ExpenseDate.ToDateConvertYYYYMMDD();
                var result = bllExpense.GetExpenseLimit(expense);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<TripExpense>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<TripExpense>());
        }

        [HttpPost]
        [Route("api/Expense/GetExpenseList")]
        public List<Expense> GetExpenseList([FromBody] ExpenseGets expense)
        {
            if (expense == null)
            {
                expense = new ExpenseGets();
            }
            //List<Expense> myTripExpenseList = new List<Expense>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[6];
            //array[0] = "spExpense_ListAll";
            //array[1] = "@pExpenseId~0";
            //array[2] = "@pUserId~" + expense.UserId;
            //array[3] = "@pStatusId~" + expense.StatusId;
            //array[4] = "@pStartDate~" + expense.FromDate.ToDateYYYYMMDD();//.Date.ToShortDateString();
            //array[5] = "@pEndDate~" + expense.ToDate.ToDateYYYYMMDD();//.Date.ToShortDateString();

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            Expense oTripExpense = new Expense();
            //            oTripExpense.ExpenseId = Convert.ToInt64(dtData.Rows[i]["ExpenseId"].ToString());
            //            oTripExpense.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
            //            oTripExpense.UserName = dtData.Rows[i]["UserName"].ToString();
            //            oTripExpense.AttendanceId = Convert.ToInt64(dtData.Rows[i]["AttendanceId"].ToString());
            //            oTripExpense.ExpenseTypeId = Convert.ToInt64(dtData.Rows[i]["ExpenseTypeId"].ToString());
            //            oTripExpense.ControlModeId = Convert.ToInt64(dtData.Rows[i]["ControlModeId"].ToString());
            //            oTripExpense.VehicleTypeId = Convert.ToInt64(dtData.Rows[i]["VehicleTypeId"].ToString());
            //            oTripExpense.CityCategoryId = Convert.ToInt64(dtData.Rows[i]["CityCategoryId"].ToString());
            //            oTripExpense.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
            //            oTripExpense.ExpenseTypeName = dtData.Rows[i]["ExpenseTypeName"].ToString();
            //            oTripExpense.ControlModeName = dtData.Rows[i]["ControlModeName"].ToString();
            //            oTripExpense.VehicleTypeName = dtData.Rows[i]["VehicleTypeName"].ToString();
            //            oTripExpense.CityCategoryName = dtData.Rows[i]["CityCategoryName"].ToString();
            //            oTripExpense.ExpenseDate = dtData.Rows[i]["ExpenseDate"].ToString().ToDateYYYYMMDD();
            //            oTripExpense.MapKm = float.Parse(dtData.Rows[i]["MapKm"].ToString());
            //            oTripExpense.ActualKm = float.Parse(dtData.Rows[i]["ActualKm"].ToString());
            //            oTripExpense.CityName = dtData.Rows[i]["CityName"].ToString();
            //            oTripExpense.ExpenseStatusName = dtData.Rows[i]["ExpenseStatusName"].ToString();
            //            oTripExpense.EligibleAmount = float.Parse(dtData.Rows[i]["EligibleAmount"].ToString());
            //            oTripExpense.ExpenseAmount = float.Parse(dtData.Rows[i]["ExpenseAmount"].ToString());
            //            oTripExpense.DocumentPath = dtData.Rows[i]["DocumentPath"].ToString();
            //            oTripExpense.Remarks = dtData.Rows[i]["Remarks"].ToString();
            //            oTripExpense.CompanyMasterId = Convert.ToDecimal(dtData.Rows[i]["CompanyMasterId"].ToString());
            //            oTripExpense.BranchMasterId = Convert.ToDecimal(dtData.Rows[i]["BranchMasterId"].ToString());
            //            oTripExpense.DivisionMasterId = Convert.ToDecimal(dtData.Rows[i]["DivisionMasterId"].ToString());

            //            oTripExpense.CompanyName = dtData.Rows[i]["CompanyName"].ToString();
            //            oTripExpense.BranchName = dtData.Rows[i]["BranchName"].ToString();
            //            oTripExpense.DivisionName = dtData.Rows[i]["DivisionName"].ToString();
            //            myTripExpenseList.Add(oTripExpense);
            //        }
            //    }

            //}
            //return myTripExpenseList;
            List<Expense> myTripExpenseList = new List<Expense>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetExpenseList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                expense.FromDate = expense.FromDate.ToDateConvertYYYYMMDD();
                expense.ToDate = expense.ToDate.ToDateConvertYYYYMMDD();
                var result = bllExpense.GetExpenseList(expense);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Expense>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Expense>());
        }

        [HttpPost]
        [Route("api/Expense/GetExpenseEntryList")]
        public List<ExpenseEntryList> GetExpenseEntryList([FromBody] ExpenseEntryGets expense)
        {
            if (expense == null)
            {
                expense = new ExpenseEntryGets();
            }
            
            List<Expense> myTripExpenseList = new List<Expense>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetExpenseEntryList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                expense.FromDate = expense.FromDate.ToDateConvertYYYYMMDD();
                expense.ToDate = expense.ToDate.ToDateConvertYYYYMMDD();
                var result = bllExpense.GetExpenseEntryList(expense);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<ExpenseEntryList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<ExpenseEntryList>());
        }

        [HttpPost]
        [Route("api/Expense/GetExpenseEntryDetails")]
        public List<Expense> GetExpenseEntryDetails([FromBody] ExpenseEntryDetailsGets expense)
        {
            if (expense == null)
            {
                expense = new ExpenseEntryDetailsGets();
            }

            List<Expense> myTripExpenseList = new List<Expense>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetExpenseEntryDetails");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {
                var result = bllExpense.ExpenseEntryDetailsGets(expense);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Expense>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Expense>());
        }

        [HttpPost]
        [Route("api/Expense/GetExpenseToApprove")]
        public List<Expense> GetExpenseToApprove([FromBody] FixedPayloadUserId expense)
        {
            if (expense == null)
            {
                expense = new FixedPayloadUserId();
            }
            //List<Expense> myTripExpenseList = new List<Expense>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[2];
            //array[0] = "spUsers_GetExpenseToApprove";
            //array[1] = "@pUserId~" + expense.UserId;

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            Expense oTripExpense = new Expense();
            //            oTripExpense.ExpenseId = Convert.ToInt64(dtData.Rows[i]["ExpenseId"].ToString());
            //            oTripExpense.UserId = Convert.ToInt64(dtData.Rows[i]["UserId"].ToString());
            //            oTripExpense.UserName = dtData.Rows[i]["UserName"].ToString();
            //            oTripExpense.ExpenseTypeId = Convert.ToInt64(dtData.Rows[i]["ExpenseTypeId"].ToString());
            //            oTripExpense.ControlModeId = Convert.ToInt64(dtData.Rows[i]["ControlModeId"].ToString());
            //            oTripExpense.VehicleTypeId = Convert.ToInt64(dtData.Rows[i]["VehicleTypeId"].ToString());
            //            oTripExpense.CityCategoryId = Convert.ToInt64(dtData.Rows[i]["CityCategoryId"].ToString());
            //            oTripExpense.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
            //            oTripExpense.ExpenseTypeName = dtData.Rows[i]["ExpenseTypeName"].ToString();
            //            oTripExpense.ControlModeName = dtData.Rows[i]["ControlModeName"].ToString();
            //            oTripExpense.VehicleTypeName = dtData.Rows[i]["VehicleTypeName"].ToString();
            //            oTripExpense.CityCategoryName = dtData.Rows[i]["CityCategoryName"].ToString();
            //            oTripExpense.ExpenseDate = dtData.Rows[i]["ExpenseDate"].ToString().ToDateYYYYMMDD();
            //            oTripExpense.MapKm = float.Parse(dtData.Rows[i]["MapKm"].ToString());
            //            oTripExpense.ActualKm = float.Parse(dtData.Rows[i]["ActualKm"].ToString());
            //            oTripExpense.CityName = dtData.Rows[i]["CityName"].ToString();
            //            oTripExpense.ExpenseStatusName = dtData.Rows[i]["ExpenseStatusName"].ToString();
            //            oTripExpense.EligibleAmount = float.Parse(dtData.Rows[i]["EligibleAmount"].ToString());
            //            oTripExpense.ExpenseAmount = float.Parse(dtData.Rows[i]["ExpenseAmount"].ToString());
            //            oTripExpense.DocumentPath = dtData.Rows[i]["DocumentPath"].ToString();
            //            oTripExpense.AttendanceId = Convert.ToInt64(dtData.Rows[i]["AttendanceId"].ToString());
            //            myTripExpenseList.Add(oTripExpense);
            //        }
            //    }

            //}
            //return myTripExpenseList;
            List<Expense> myTripExpenseList = new List<Expense>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetExpenseToApprove");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllExpense.GetExpenseToApprove(expense);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<Expense>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<Expense>());
        }

        [HttpPost]
        [Route("api/Expense/ApproveExpense")]
        public ApproveExpense ApproveExpense([FromBody] ApproveExpense expense)
        {
            if (expense == null)
            {
                expense = new ApproveExpense();
            }
            //List<Expense> myTripExpenseList = new List<Expense>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[5];
            //array[0] = "spExpense_ApproveByAuthorizeUser";
            //array[1] = "@pExpenseId~" + expense.ExpenseId;
            //array[2] = "@pUserId~" + expense.UserId;
            //array[3] = "@pApprovedAmount~" + expense.ApprovedAmount;
            //array[4] = "@pRemarks~" + expense.Remarks;
            //string result = da.ExcNonQuery(ref array, false);

            //if (result.Length > 0)
            //{
            //    if (result.Contains("S :"))
            //    {
            //        expense.Success = true;
            //        expense.ReturnMessage = "Expense Approved Succesfully.";
            //    }
            //    else
            //    {
            //        expense.Success = false;
            //        expense.ReturnMessage = result.ToString();
            //    }
            //}
            //return expense;
            Expense myExpenseList = new Expense();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/ApproveExpense");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllExpense.ApproveExpense(expense);
                if (result != null && result.Data != null)
                {
                    return (result.Data as ApproveExpense);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return expense;
        }

        [HttpPost]
        [Route("api/Expense/RejectExpense")]
        public RejectExpense RejectExpense([FromBody] RejectExpense expense)
        {
            if (expense == null)
            {
                expense = new RejectExpense();
            }
            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[4];
            //array[0] = "spExpense_RejectByAuthorizeUser";
            //array[1] = "@pExpenseId~" + expense.ExpenseId;
            //array[2] = "@pUserId~" + expense.UserId;
            //array[3] = "@pRejectRemarks~" + expense.ExpenseRejectRemarks;

            //string result = da.ExcNonQuery(ref array, false);

            //if (result.Length > 0)
            //{
            //    if (result.Contains("S :"))
            //    {
            //        expense.Success = true;
            //        expense.ReturnMessage = "Expense Rejected Succesfully.";
            //    }
            //    else
            //    {
            //        expense.Success = false;
            //        expense.ReturnMessage = result.ToString();
            //    }
            //}
            //return expense;
            Expense myExpenseList = new Expense();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expense);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/ExpenseDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllExpense.RejectExpense(expense);
                if (result != null && result.Data != null)
                {
                    return (result.Data as RejectExpense);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return expense;
        }

        // GET: Expense
        [HttpPost]
        [Route("api/Expense/GetCityCategoryList")]
        public List<FieldForceWeb.Model.ASPAPIController.CityCategory> GetCityCategoryList([FromBody] CityCategoryGet cityCategory)
        {
            if (cityCategory == null)
            {
                cityCategory = new CityCategoryGet();
            }
            cityCategory.CityCategoryId = 0;

            //List<CityCategory> myCityCategoryList = new List<CityCategory>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[2];
            //array[0] = "spCityCategoryMaster_ListAll";
            //array[1] = "@pCityCategoryId~0";


            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            CityCategory oCityCategory = new CityCategory();
            //            oCityCategory.CityCategoryId = Convert.ToInt64(dtData.Rows[i]["CityCategoryId"].ToString());
            //            oCityCategory.CityCategoryName = dtData.Rows[i]["CityCategoryName"].ToString();
            //            myCityCategoryList.Add(oCityCategory);
            //        }
            //    }

            //}
            //return myCityCategoryList;
            List<FieldForceWeb.Model.ASPAPIController.CityCategory> myCategoryMasterList = new List<Model.ASPAPIController.CityCategory>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(cityCategory);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetCityCategoryList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllExpense.GetCityCategoryList(cityCategory);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<FieldForceWeb.Model.ASPAPIController.CityCategory>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<FieldForceWeb.Model.ASPAPIController.CityCategory>());
        }
      
        [HttpPost]
        [Route("api/Expense/GetExpenseTypeList")]
        public List<FieldForceWeb.Model.ASPAPIController.ExpenseType> GetExpenseTypeList([FromBody] ExpenseTypeGet expenseType)
        {
            if (expenseType == null)
            {
                expenseType = new ExpenseTypeGet();
            }
            //List<ExpenseType> myExpenseTypeList = new List<ExpenseType>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[4];
            //array[0] = "spUserCategoryGrade_GetExpenseType";
            //array[1] = "@pUserId~" + expenseType.UserId;
            //array[2] = "@pCityId~" + expenseType.CityId;
            //array[3] = "@pExpenseDate~" + expenseType.ExpenseDate.ToDateYYYYMMDD();

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            ExpenseType oExpenseType = new ExpenseType();
            //            oExpenseType.ExpenseTypeId = Convert.ToInt64(dtData.Rows[i]["ExpenseTypeId"].ToString());
            //            oExpenseType.ExpenseTypeName = dtData.Rows[i]["ExpenseTypeName"].ToString();
            //            oExpenseType.ControlModeId = Convert.ToInt64(dtData.Rows[i]["ControlModeId"].ToString());
            //            oExpenseType.ControlModeName = dtData.Rows[i]["ControlModeName"].ToString();
            //            oExpenseType.VehicleTypeId = Convert.ToInt64(dtData.Rows[i]["VehicleTypeId"].ToString());
            //            oExpenseType.VehicleTypeName = dtData.Rows[i]["VehicleTypeName"].ToString();
            //            oExpenseType.IsAttachmentRequired = bool.Parse(dtData.Rows[i]["IsAttachmentRequired"].ToString());

            //            oExpenseType.TotalTrips = dtData.Rows[i]["TotalTrips"].ToString();
            //            oExpenseType.MapKm = float.Parse(dtData.Rows[i]["MapKm"].ToString());
            //            oExpenseType.ActualKm = float.Parse(dtData.Rows[i]["ActualKm"].ToString());

            //            oExpenseType.EligibleAmount = float.Parse(dtData.Rows[i]["EligibleAmount"].ToString());
            //            oExpenseType.ExpenseAmount = float.Parse(dtData.Rows[i]["ExpenseAmount"].ToString());

            //            myExpenseTypeList.Add(oExpenseType);

            //        }
            //    }
            //}
            //return myExpenseTypeList;
            List<FieldForceWeb.Model.ASPAPIController.ExpenseType> myExpenseTypeList = new List<FieldForceWeb.Model.ASPAPIController.ExpenseType>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expenseType);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetExpenseTypeList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                expenseType.ExpenseDate = expenseType.ExpenseDate.ToDateConvertYYYYMMDD();
                var result = bllExpense.GetExpenseTypeList(expenseType);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<FieldForceWeb.Model.ASPAPIController.ExpenseType>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<FieldForceWeb.Model.ASPAPIController.ExpenseType>());
        }

        [HttpPost]
        [Route("api/Expense/GetControlModeList")]
        public List<ControlMode> GetControlModeList([FromBody] ControlModeGet controlMode)
        {
            if (controlMode == null)
            {
                controlMode = new ControlModeGet();
            }
            //List<ControlMode> myControlModeList = new List<ControlMode>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[4];
            //array[0] = "spUserCategoryGrade_GetControlMode";
            //array[1] = "@pUserId~" + controlMode.UserId;
            //array[2] = "@pExpenseTypeId~" + controlMode.ExpenseTypeId;
            //array[3] = "@pCityId~" + controlMode.CityId;

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            ControlMode oControlMode = new ControlMode();
            //            oControlMode.ControlModeId = Convert.ToInt64(dtData.Rows[i]["ControlModeId"].ToString());
            //            oControlMode.ControlModeName = dtData.Rows[i]["ControlModeName"].ToString();
            //            myControlModeList.Add(oControlMode);
            //        }
            //    }

            //}
            //return myControlModeList;
            List<ControlMode> myCategoryMasterList = new List<ControlMode>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(controlMode);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetCategoryMasterList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllExpense.GetControlModeList(controlMode);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<ControlMode>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<ControlMode>());
        }

        [HttpPost]
        [Route("api/Expense/GetVehicleTypeTypeList")]
        public List<VehicleType> GetVehicleTypeTypeList([FromBody] VehicleTypeGet vehicleType)
        {
            if (vehicleType == null)
            {
                vehicleType = new VehicleTypeGet();
            }
            //List<VehicleType> myVehicleTypeList = new List<VehicleType>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[4];
            //array[0] = "spUserCategoryGrade_GetVehicleType";
            //array[1] = "@pUserId~" + vehicleType.UserId;
            //array[2] = "@pExpenseTypeId~" + vehicleType.ExpenseTypeId;
            //array[3] = "@pCityId~" + vehicleType.CityId;

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            VehicleType oVehicleType = new VehicleType();
            //            oVehicleType.VehicleTypeId = Convert.ToInt64(dtData.Rows[i]["VehicleTypeId"].ToString());
            //            oVehicleType.VehicleTypeName = dtData.Rows[i]["VehicleTypeName"].ToString();
            //            myVehicleTypeList.Add(oVehicleType);
            //        }
            //    }

            //}
            //return myVehicleTypeList;
            List<VehicleType> myVehicleTypeList = new List<VehicleType>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(vehicleType);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetCategoryMasterList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllExpense.GetVehicleTypeTypeList(vehicleType);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<VehicleType>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<VehicleType>());
        }

        [HttpPost]
        [Route("api/Expense/GetExpenseStatusList")]
        public List<ExpenseStatus> GetExpenseStatusList([FromBody] ExpenseStatusGet cityCategory)
        {
            if (cityCategory == null)
            {
                cityCategory = new ExpenseStatusGet();
            }
            cityCategory.ExpenseStatusId = 0;
            //List<ExpenseStatus> myExpenseStatusList = new List<ExpenseStatus>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[2];
            //array[0] = "spExpenseStatusMaster_ListAll";
            //array[1] = "@pExpenseStatusId~0";

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            ExpenseStatus oExpenseStatus = new ExpenseStatus();
            //            oExpenseStatus.ExpenseStatusId = Convert.ToInt64(dtData.Rows[i]["ExpenseStatusId"].ToString());
            //            oExpenseStatus.ExpenseStatusName = dtData.Rows[i]["ExpenseStatusName"].ToString();
            //            myExpenseStatusList.Add(oExpenseStatus);
            //        }
            //    }

            //}
            //return myExpenseStatusList;
            List<ExpenseStatus> myCategoryMasterList = new List<ExpenseStatus>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(cityCategory);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/Expense/GetExpenseStatusList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllExpense.GetExpenseStatusList(cityCategory);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<ExpenseStatus>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<ExpenseStatus>());
        }

        [HttpPost]
        [Route("api/Expense/GetExpenseCityList")]
        public List<ExpenseCity> GetCityList([FromBody] ExpenseCityGet expenseCity)
        {
            if (expenseCity == null)
            {
                expenseCity = new ExpenseCityGet();
            }
            //List<ExpenseCity> myCityList = new List<ExpenseCity>();

            //DataAccess da = new DataAccess();
            //DataTable dtData = new DataTable();

            //string[] array = new string[3];
            //array[0] = "spExpense_CityMasterList";
            //array[1] = "@pUserId~" + expenseCity.UserId;
            //array[2] = "@pExpenseDate~" + expenseCity.ExpenseDate.ToDateYYYYMMDD();

            //dtData = da.getListAllData(array);

            //if (dtData != null)
            //{
            //    if (dtData.Rows.Count > 0)
            //    {
            //        for (int i = 0; i < dtData.Rows.Count; i++)
            //        {
            //            ExpenseCity oCity = new ExpenseCity();
            //            oCity.StateId = Convert.ToInt64(dtData.Rows[i]["StateId"].ToString());
            //            oCity.CityId = Convert.ToInt64(dtData.Rows[i]["CityId"].ToString());
            //            oCity.CityName = dtData.Rows[i]["CityName"].ToString();
            //            myCityList.Add(oCity);
            //        }
            //    }

            //}
            //return myCityList;
            List<ExpenseCity> myCategoryMasterList = new List<ExpenseCity>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(expenseCity);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetCategoryMasterList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {

                expenseCity.ExpenseDate = expenseCity.ExpenseDate.ToDateConvertYYYYMMDD();
                var result = bllExpense.GetCityList(expenseCity);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<ExpenseCity>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<ExpenseCity>());
        }

        #region "Public/Private Functions"
        private string GetExpenseDocumentPath(string expenseDocumentBaseString)
        {
            string expenseDocumentPath = "";

            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            expenseDocumentPath = Helpers.ExpenseDocumentPath + myfilename + ".jpeg";            
            //Helpers.ExpenseDocumentPath + myfilename + ".jpeg";//WebConfigurationManager.AppSettings["ExpenseDocumentPath"] + myfilename + ".jpeg";
            string filepath = Helpers.ExpenseDocumentPath + myfilename + ".jpeg";
            //Helpers.ExpenseDocuments + myfilename + ".jpeg"; //HttpContext.Current.Server.MapPath("~/ExpenseDocuments/" + myfilename + ".jpeg");
            expenseDocumentPath = expenseDocumentPath.Replace(@"wwwroot/", "");
            if (expenseDocumentBaseString == "" || expenseDocumentBaseString.ToLower() == "string")
            {
                expenseDocumentPath = "";
            }
            else
            {
                var bytess = Convert.FromBase64String(expenseDocumentBaseString);
                using (var imageFile = new FileStream(filepath, FileMode.OpenOrCreate))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            return expenseDocumentPath;

        }
        #endregion

        [HttpPost]
        [Route("api/Expense/ExpenseAdd")]
        public Expense ExpenseAdd([FromBody] Expense expense)
        {
            string expenseDocumentPath = string.Empty;
            if (expense != null && expense.FilePath1 != null)
            {
                if (expense.FilePath1 != "")
                {
                    if (expense.FilePath1.Contains("ExpenseDocuments"))
                    {
                        expenseDocumentPath = expense.FilePath1;
                    }
                    else
                    {
                        expenseDocumentPath = GetExpenseDocumentPath(expense.FilePath1);
                    }
                }
            }        
            
            try
            {                
                expense.ExpenseDate = expense.ExpenseDate.ToDateConvertYYYYMMDD();                
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }

            DataAccess da = new DataAccess();
            string[] array = new string[20];
            array[0] = "spExpense_Add";
            array[1] = "@pExpenseId~0";
            array[2] = "@pUserId~" + expense.UserId;
            array[3] = "@pCityId~" + expense.CityId;
            array[4] = "@pExpenseTypeId~" + expense.ExpenseTypeId;
            array[5] = "@pControlModeId~" + expense.ControlModeId;
            array[6] = "@pVehicleTypeID~" + expense.VehicleTypeId;
            array[7] = "@pEligibleAmount~" + expense.EligibleAmount;
            array[8] = "@pMapKm~" + expense.MapKm;
            array[9] = "@pExpenseAmount~" + expense.ExpenseAmount;
            array[10] = "@pActualKm~" + expense.ActualKm;
            array[11] = "@pRemarks~" + expense.Remarks;
            array[12] = "@pDocumentPath~" + expenseDocumentPath;
            array[13] = "@pStatusId~" + expense.StatusId;
            array[14] = "@pTripId~" + expense.TripId;
            array[15] = "@pCreateBy~" + expense.CreateBy;
            array[16] = "@pExpenseDate~" + expense.ExpenseDate.ToDateYYYYMMDD();
            array[17] = "@pCompanyMasterId~" + expense.CompanyMasterId;
            array[18] = "@pBranchMasterId~" + expense.BranchMasterId;
            array[19] = "@pDivisionMasterId~" + expense.DivisionMasterId;

            string result = da.ExcNonQuery(ref array, true);

            if (result.Length > 0)
            {
                if (result.Contains("S :"))
                {
                    expense.ExpenseId = Convert.ToInt64(array[1]);
                    expense.Success = true;
                    expense.ReturnMessage = "Expense Added Succesfully.";
                    expense.DocumentPath = "";
                }
                else
                {
                    expense.Success = false;
                    expense.ReturnMessage = result.ToString();
                    expense.DocumentPath = "";
                }
            }
            return expense;
        }


        [HttpPost]
        [Route("api/Expense/ExpenseUpdate")]
        public Expense ExpenseUpdate([FromBody] Expense expense)
        {
            string expenseDocumentPath = "";
            if (expense.DocumentPath == null || expense.DocumentPath == "")
            {
                expenseDocumentPath = "";
            }
            else
            {                
                if (expense != null && expense.FilePath1 != null)
                {
                    if (expense.FilePath1 != "")
                    {
                        if (expense.FilePath1.Contains("ExpenseDocuments"))
                        {
                            expenseDocumentPath = expense.FilePath1;
                        }
                        else
                        {
                            expenseDocumentPath = GetExpenseDocumentPath(expense.FilePath1);
                        }
                    }
                }                
            }
            DataAccess da = new DataAccess();
            string[] array = new string[6];
            array[0] = "spExpense_AppUpdate";
            array[1] = "@pExpenseId~" + expense.ExpenseId;
            array[2] = "@pUserId~" + expense.UserId;
            array[3] = "@pRemarks~" + expense.Remarks;
            array[4] = "@pExpenseAmount~" + expense.ExpenseAmount;
            array[5] = "@pDocumentPath~" + expenseDocumentPath;
            //array[6] = "@pFilePath1~" + expense.FilePath1;
            //array[7] = "@pFilePath2~" + expense.FilePath2;
            //array[8] = "@pFilePath3~" + expense.FilePath3;
            //array[9] = "@pFilePath4~" + expense.FilePath4;
            string result = da.ExcNonQuery(ref array, false);
            if (result.Length > 0)
            {
                if (result.Contains("S :"))
                {
                    expense.Success = true;
                    expense.ReturnMessage = "Expense Updated Succesfully.";
                    expense.DocumentPath = "";
                }
                else
                {
                    expense.Success = false;
                    expense.ReturnMessage = result.ToString();
                    expense.DocumentPath = "";
                }
            }
            return expense;
        }


    }
}
