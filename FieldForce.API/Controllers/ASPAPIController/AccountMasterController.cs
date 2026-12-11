using FieldForceWeb.API.Controllers.Common;
using FieldForceWeb.BLL.ASPAPIController;
using FieldForceWeb.BLL.Common;
using FieldForceWeb.BLL.DropDown;
using FieldForceWeb.BLL.Login;
using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Model.DropDown;
using FieldForceWeb.Model.Master;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Data;
using System.Data.SqlClient;
using System.Net;
using IHostingEnvironment = Microsoft.AspNetCore.Hosting.IHostingEnvironment;

namespace FieldForceWeb.API.Controllers.ASPAPIController
{
    public class AccountMasterController : BaseController
    {
        #region Private Variable

        BLLAccountMaster bllAccountMaster;
        BLLAPILoginDetails bllAPILoginDetails;

        #endregion

        #region Constructor
        public AccountMasterController(IHostingEnvironment hostingEnvironment, IHttpContextAccessor httpContextAccessor)
            : base(httpContextAccessor)
        {            
            Helpers.hostingEnvironment = hostingEnvironment;
            bllAccountMaster = new BLLAccountMaster();
            bllAPILoginDetails = new BLLAPILoginDetails();
        }
        #endregion

        #region Public Method

        [HttpPost]
        [Route("api/AccountMaster/GetPartyDealerList")]
        public List<AccountMasterPartyDealerList> GetPartyDealerList([FromBody] FixedPayload accountMasterList)
        {
            if (accountMasterList == null)
            {
                accountMasterList = new FixedPayload();
            }
            List<AccountMasterPartyDealerList> myAccountMasterList = new List<AccountMasterPartyDealerList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMasterList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetPartyDealerList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllAccountMaster.GetPartyDealerList(accountMasterList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<AccountMasterPartyDealerList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<AccountMasterPartyDealerList>());
        }

        [HttpPost]
        [Route("api/AccountMaster/GetPartyDealerDetails")]
        public List<AccountMasterList> GetPartyDealerDetails([FromBody] AccountMasterListGet accountMasterList)
        {
            if (accountMasterList == null)
            {
                accountMasterList = new AccountMasterListGet();
            }
            List<AccountMasterList> myAccountMasterList = new List<AccountMasterList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMasterList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetPartyDealerDetails");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllAccountMaster.GetPartyDealerDetails(accountMasterList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<AccountMasterList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<AccountMasterList>());
        }
               
        [HttpPost]
        [Route("api/AccountMaster/PartyDealerInsertUpdate")]
        public AccountMaster PartyDealerInsertUpdate([FromBody] AccountMaster accountMaster)
        {
            if (accountMaster == null)
            {
                accountMaster = new AccountMaster();
                accountMaster.ReturnMessage = "Internal Error - Mismatched Payload type";
                accountMaster.Success = false;
                return accountMaster;
            }
            AccountMaster myAccountMasterList = new AccountMaster();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/AccountMasterInsertUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllAccountMaster.PartyDealerInsertUpdate(accountMaster);
                if (result != null && result.Data != null)
                {
                    return (result.Data as AccountMaster);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return accountMaster;
        }

        [HttpPost]
        [Route("api/AccountMaster/PartyDealerDelete")]
        public AccountMasterListDelete PartyDealerDelete([FromBody] AccountMasterListDelete accountMaster)
        {
            if (accountMaster == null)
            {
                accountMaster = new AccountMasterListDelete();
            }
            AccountMaster myAccountMasterList = new AccountMaster();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/PartyDealerDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllAccountMaster.PartyDealerDelete(accountMaster);
                if (result != null && result.Data != null)
                {
                    return (result.Data as AccountMasterListDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return accountMaster;
        }

        [HttpPost]
        [Route("api/AccountMaster/GetPartyDealerSearchList")]
        public List<PartyDealerSearchListResponse> GetPartyDealerSearchList([FromBody] GetPartySearchListModel accountMasterList)
        {
            if (accountMasterList == null)
            {
                accountMasterList = new GetPartySearchListModel();
            }
            List<PartyDealerSearchListResponse> myAccountMasterList = new List<PartyDealerSearchListResponse>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMasterList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetPartyDealerSearchList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllAccountMaster.GetPartyDealerSearchList(accountMasterList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<PartyDealerSearchListResponse>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<PartyDealerSearchListResponse>());
        }


        [HttpPost]
        [Route("api/AccountMaster/GetCategoryMasterList")]
        public List<CategoryMaster> GetCategoryMasterList([FromBody] CategoryMasterGet categoryMaster)
        {
            if (categoryMaster == null)
            {
                categoryMaster = new CategoryMasterGet();
            }
            List<CategoryMaster> myCategoryMasterList = new List<CategoryMaster>();
            
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(categoryMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetCategoryMasterList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllAccountMaster.GetCategoryMasterList(categoryMaster);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<CategoryMaster>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<CategoryMaster>());
        }

        [HttpPost]
        [Route("api/AccountMaster/GetDropDownValueList")]
        public List<DropDownValue> GetDropDownValueList([FromBody] DropDownValueGet dropDownValue)
        {
            if (dropDownValue == null)
            {
                dropDownValue = new DropDownValueGet();
            }
            List<DropDownValue> myDropDownValueList = new List<DropDownValue>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(dropDownValue);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetDropDownValueList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllAccountMaster.GetDropDownValueList(dropDownValue);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<DropDownValue>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<DropDownValue>());
        }

        [HttpPost]
        [Route("api/AccountMaster/GetCityStateCountryList")]
        public List<CityStateCountry> GetCityStateCountryList([FromBody] CityStateCountryGet cityStateCountry)
        {
            if (cityStateCountry == null)
            {
                cityStateCountry = new CityStateCountryGet();
            }
            List<CityStateCountry> myCityStateCountryList = new List<CityStateCountry>(); 
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(cityStateCountry);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetCityStateCountryList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllAccountMaster.GetCityStateCountryList(cityStateCountry);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<CityStateCountry>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<CityStateCountry>());
        }

        #region "Public/Private Functions"
        private string GetAccountFilePath(string accountFilePathString)
        {
            string accountFilePath = "";
            var myfilename = string.Format(@"{0}", Guid.NewGuid());
            accountFilePath = Helpers.AccountFilePath + myfilename + ".jpeg";
            string accountReturnFilePath = accountFilePath.Replace(@"wwwroot/", "");
            if (accountFilePathString == "" || accountFilePathString.ToLower() == "string")
            {
                accountReturnFilePath = "";
            }
            else
            {
                var bytess = Convert.FromBase64String(accountFilePathString);
                using (var imageFile = new FileStream(accountFilePath, FileMode.Create))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            return accountReturnFilePath;

        }
        #endregion


        #endregion

        #region un-used API

        [HttpPost]
        [Route("api/AccountMaster/GetAccountMasterList")]
        public List<AccountMasterList> GetVisitAccountMaster([FromBody] AccountMasterListGet accountMasterList)
        {
            List<AccountMasterList> myAccountMasterList = new List<AccountMasterList>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMasterList);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetAccountMasterList");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllAccountMaster.GetVisitAccountMaster(accountMasterList);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<AccountMasterList>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<AccountMasterList>());
        }

        [HttpPost]
        [Route("api/AccountMaster/GetAccountMasterDetails")]
        public List<AccountMaster> GetAccountMasterDetails([FromBody] AccountMasterListGet accountMaster)
        {
            List<AccountMaster> myAccountMasterDetails = new List<AccountMaster>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetAccountMasterDetails");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllAccountMaster.GetAccountMasterDetails(accountMaster);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<AccountMaster>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<AccountMaster>());
        }

        [HttpPost]
        [Route("api/AccountMaster/GetAccountMaster")]
        public List<AccountMaster> GetAccountMaster([FromBody] AccountMasterGet accountMaster)
        {
            List<AccountMaster> myAccountMasterList = new List<AccountMaster>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/GetAccountMaster");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                var result = bllAccountMaster.GetAccountMaster(accountMaster);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<AccountMaster>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<AccountMaster>());
        }

        [HttpPost]
        [Route("api/AccountMaster/AccountMasterAdd")]
        public AccountMaster AccountMasterAdd([FromBody] AccountMaster accountMaster)
        {
            AccountMaster myAccountMasterList = new AccountMaster();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/AccountMasterAdd");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                string accountMasterFilePath1 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath1 != null)
                {
                    if (accountMaster.FilePath1 != "")
                    {
                        if (accountMaster.FilePath1.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath1 = accountMaster.FilePath1;
                        }
                        else
                        {
                            accountMasterFilePath1 = GetAccountFilePath(accountMaster.FilePath1);
                        }
                    }
                }
                accountMaster.FilePath1 = accountMasterFilePath1;
                string accountMasterFilePath2 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath2 != null)
                {
                    if (accountMaster.FilePath2 != "")
                    {
                        if (accountMaster.FilePath2.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath2 = accountMaster.FilePath2;
                        }
                        else
                        {
                            accountMasterFilePath2 = GetAccountFilePath(accountMaster.FilePath2);
                        }
                    }
                }
                accountMaster.FilePath2 = accountMasterFilePath2;
                string accountMasterFilePath3 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath3 != null)
                {
                    if (accountMaster.FilePath3 != "")
                    {
                        if (accountMaster.FilePath3.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath3 = accountMaster.FilePath3;
                        }
                        else
                        {
                            accountMasterFilePath3 = GetAccountFilePath(accountMaster.FilePath3);
                        }
                    }
                }
                accountMaster.FilePath3 = accountMasterFilePath3;
                string accountMasterFilePath4 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath4 != null)
                {
                    if (accountMaster.FilePath4 != "")
                    {
                        if (accountMaster.FilePath4.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath4 = accountMaster.FilePath4;
                        }
                        else
                        {
                            accountMasterFilePath4 = GetAccountFilePath(accountMaster.FilePath4);
                        }
                    }
                }
                accountMaster.FilePath4 = accountMasterFilePath4;
                StatusCode result = bllAccountMaster.AccountMasterAdd(accountMaster);
                if (result != null && result.Data != null)
                {
                    return (result.Data as AccountMaster);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return accountMaster;
        }

        [HttpPost]
        [Route("api/AccountMaster/AccountMasterUpdate")]
        public AccountMaster AccountMasterUpdate([FromBody] AccountMaster accountMaster)
        {
            AccountMaster myAccountMasterList = new AccountMaster();
            #region Api Login Details Add    
            try
            {
                string accountMasterFilePath1 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath1 != null)
                {
                    if (accountMaster.FilePath1 != "")
                    {
                        if (accountMaster.FilePath1.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath1 = accountMaster.FilePath1;
                        }
                        else
                        {
                            accountMasterFilePath1 = GetAccountFilePath(accountMaster.FilePath1);
                        }
                    }
                }
                accountMaster.FilePath1 = accountMasterFilePath1;
                string accountMasterFilePath2 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath2 != null)
                {
                    if (accountMaster.FilePath2 != "")
                    {
                        if (accountMaster.FilePath2.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath2 = accountMaster.FilePath2;
                        }
                        else
                        {
                            accountMasterFilePath2 = GetAccountFilePath(accountMaster.FilePath2);
                        }
                    }
                }
                accountMaster.FilePath2 = accountMasterFilePath2;
                string accountMasterFilePath3 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath3 != null)
                {
                    if (accountMaster.FilePath3 != "")
                    {
                        if (accountMaster.FilePath3.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath3 = accountMaster.FilePath3;
                        }
                        else
                        {
                            accountMasterFilePath3 = GetAccountFilePath(accountMaster.FilePath3);
                        }
                    }
                }
                accountMaster.FilePath3 = accountMasterFilePath3;
                string accountMasterFilePath4 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath4 != null)
                {
                    if (accountMaster.FilePath4 != "")
                    {
                        if (accountMaster.FilePath4.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath4 = accountMaster.FilePath4;
                        }
                        else
                        {
                            accountMasterFilePath4 = GetAccountFilePath(accountMaster.FilePath4);
                        }
                    }
                }
                accountMaster.FilePath4 = accountMasterFilePath4;
                string json = JsonConvert.SerializeObject(accountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/AccountMasterUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllAccountMaster.AccountMasterUpdate(accountMaster);
                if (result != null && result.Data != null)
                {
                    return (result.Data as AccountMaster);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return accountMaster;
        }

        [HttpPost]
        [Route("api/AccountMaster/AccountMasterInsertUpdate")]
        public AccountMaster AccountMasterInsertUpdate([FromBody] AccountMaster accountMaster)
        {
            AccountMaster myAccountMasterList = new AccountMaster();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/AccountMasterInsertUpdate");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                string accountMasterFilePath1 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath1 != null)
                {
                    if (accountMaster.FilePath1 != "")
                    {
                        if (accountMaster.FilePath1.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath1 = accountMaster.FilePath1;
                        }
                        else
                        {
                            accountMasterFilePath1 = GetAccountFilePath(accountMaster.FilePath1);
                        }
                    }
                }
                accountMaster.FilePath1 = accountMasterFilePath1;
                string accountMasterFilePath2 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath2 != null)
                {
                    if (accountMaster.FilePath2 != "")
                    {
                        if (accountMaster.FilePath2.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath2 = accountMaster.FilePath2;
                        }
                        else
                        {
                            accountMasterFilePath2 = GetAccountFilePath(accountMaster.FilePath2);
                        }
                    }
                }
                accountMaster.FilePath2 = accountMasterFilePath2;
                string accountMasterFilePath3 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath3 != null)
                {
                    if (accountMaster.FilePath3 != "")
                    {
                        if (accountMaster.FilePath3.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath3 = accountMaster.FilePath3;
                        }
                        else
                        {
                            accountMasterFilePath3 = GetAccountFilePath(accountMaster.FilePath3);
                        }
                    }
                }
                accountMaster.FilePath3 = accountMasterFilePath3;
                string accountMasterFilePath4 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath4 != null)
                {
                    if (accountMaster.FilePath4 != "")
                    {
                        if (accountMaster.FilePath4.Contains("AccountFilePath"))
                        {
                            accountMasterFilePath4 = accountMaster.FilePath4;
                        }
                        else
                        {
                            accountMasterFilePath4 = GetAccountFilePath(accountMaster.FilePath4);
                        }
                    }
                }
                accountMaster.FilePath4 = accountMasterFilePath4;
                StatusCode result = bllAccountMaster.AccountMasterInsertUpdate(accountMaster);
                if (result != null && result.Data != null)
                {
                    return (result.Data as AccountMaster);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return accountMaster;
        }

        [HttpPost]
        [Route("api/AccountMaster/AccountMasterDelete")]
        public AccountMasterListDelete AccountMasterDelete([FromBody] AccountMasterListDelete accountMaster)
        {
            AccountMaster myAccountMasterList = new AccountMaster();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(accountMaster);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/AccountMasterDelete");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion
            try
            {
                StatusCode result = bllAccountMaster.AccountMasterDelete(accountMaster);
                if (result != null && result.Data != null)
                {
                    return (result.Data as AccountMasterListDelete);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return accountMaster;
        }

        [HttpPost]
        [Route("api/AccountMaster/ShippingAddressGet")]
        public List<ShippingAddressGet> ShippingAddressGet([FromBody] ShippingAddress shippingAddressGet)
        {
            if (shippingAddressGet == null)
            {
                shippingAddressGet = new ShippingAddress();
            }
            List<ShippingAddressGet> myAccountMasterList = new List<ShippingAddressGet>();
            #region Api Login Details Add    
            try
            {
                string json = JsonConvert.SerializeObject(shippingAddressGet);
                StatusCode sstatusCode = bllAPILoginDetails.APIEntryPoint("", json, "api/AccountMaster/ShippingAddressGet");
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            #endregion

            try
            {

                var result = bllAccountMaster.ShippingAddressGet(shippingAddressGet);
                if (result.Code == (int)HttpStatusCode.OK && result.Data != null)
                {
                    return (result.Data as List<ShippingAddressGet>);
                }
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
            }
            return (new List<ShippingAddressGet>());
        }
        #endregion

        #region Multi-Contact Grid (tblAccountMasterContact)
        public class AccountMasterContactDto
        {
            public long AccountMasterContactId { get; set; }
            public long AccountMasterId { get; set; }
            public bool IsPrimary { get; set; }
            public string ContactName { get; set; } = string.Empty;
            public string? RoleDesignation { get; set; }
            public string? Department { get; set; }
            public string? Phone { get; set; }
            public string? Phone2 { get; set; }
            public string? Email { get; set; }
            public string? Email2 { get; set; }
            public string? ContactDate { get; set; }
            public bool IsActive { get; set; } = true;
        }

        public class SaveContactsRequest
        {
            public long AccountMasterId { get; set; }
            public long UserId { get; set; }
            public List<AccountMasterContactDto> Contacts { get; set; } = new();
        }

        public class QuickAddContactRequest
        {
            public long AccountMasterId { get; set; }
            public string ContactName { get; set; } = string.Empty;
            public string? Phone { get; set; }
            public string? Email { get; set; }
            public long UserId { get; set; }
        }

        [HttpGet]
        [Route("api/AccountMaster/GetContacts/{accountMasterId}")]
        public IActionResult GetContacts([FromRoute] long accountMasterId)
        {
            var items = new List<AccountMasterContactDto>();
            if (accountMasterId <= 0)
            {
                return Ok(new { code = 200, message = "Success", data = items });
            }

            try
            {
                using var conn = new SqlConnection(Helpers.ConnectionString);
                using var cmd = new SqlCommand("dbo.spAccountMasterContact_Get", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };
                cmd.Parameters.AddWithValue("@pAccountMasterId", accountMasterId);

                conn.Open();
                using var reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    items.Add(new AccountMasterContactDto
                    {
                        AccountMasterContactId = reader["AccountMasterContactId"] != DBNull.Value ? Convert.ToInt64(reader["AccountMasterContactId"]) : 0,
                        AccountMasterId = reader["AccountMasterId"] != DBNull.Value ? Convert.ToInt64(reader["AccountMasterId"]) : accountMasterId,
                        IsPrimary = reader["IsPrimary"] != DBNull.Value && Convert.ToBoolean(reader["IsPrimary"]),
                        ContactName = reader["ContactName"]?.ToString() ?? string.Empty,
                        RoleDesignation = reader["RoleDesignation"]?.ToString() ?? string.Empty,
                        Department = reader["Department"]?.ToString() ?? string.Empty,
                        Phone = reader["Phone"]?.ToString() ?? string.Empty,
                        Phone2 = reader["Phone2"]?.ToString() ?? string.Empty,
                        Email = reader["Email"]?.ToString() ?? string.Empty,
                        Email2 = reader["Email2"]?.ToString() ?? string.Empty,
                        ContactDate = reader["ContactDate"] != DBNull.Value ? Convert.ToDateTime(reader["ContactDate"]).ToString("yyyy-MM-dd") : string.Empty,
                        IsActive = reader["IsActive"] == DBNull.Value || Convert.ToBoolean(reader["IsActive"]),
                    });
                }
                return Ok(new { code = 200, message = "Success", data = items });
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return Ok(new { code = 500, message = ex.Message, data = items });
            }
        }

        [HttpPost]
        [Route("api/AccountMaster/SaveContacts")]
        public IActionResult SaveContacts([FromBody] SaveContactsRequest? request)
        {
            if (request == null || request.AccountMasterId <= 0)
            {
                return Ok(new { code = 400, message = "Invalid AccountMasterId." });
            }

            try
            {
                var json = JsonConvert.SerializeObject(request.Contacts ?? new List<AccountMasterContactDto>(),
                    new JsonSerializerSettings { ContractResolver = new Newtonsoft.Json.Serialization.CamelCasePropertyNamesContractResolver() });

                using var conn = new SqlConnection(Helpers.ConnectionString);
                using var cmd = new SqlCommand("dbo.spAccountMasterContact_SaveJson", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };
                cmd.Parameters.AddWithValue("@pAccountMasterId", request.AccountMasterId);
                cmd.Parameters.AddWithValue("@pUserId", request.UserId);
                cmd.Parameters.AddWithValue("@pContactsJson", json);

                conn.Open();
                cmd.ExecuteNonQuery();
                return Ok(new { code = 200, message = "Contacts saved successfully." });
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return Ok(new { code = 500, message = ex.Message });
            }
        }

        [HttpPost]
        [Route("api/AccountMaster/QuickAddContact")]
        public IActionResult QuickAddContact([FromBody] QuickAddContactRequest? request)
        {
            if (request == null || request.AccountMasterId <= 0 || string.IsNullOrWhiteSpace(request.ContactName))
            {
                return Ok(new { code = 400, message = "Party and Contact Name are required.", data = (object?)null });
            }

            try
            {
                AccountMasterContactDto? saved = null;
                using var conn = new SqlConnection(Helpers.ConnectionString);
                using var cmd = new SqlCommand("dbo.spAccountMasterContact_QuickAdd", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };
                cmd.Parameters.AddWithValue("@pAccountMasterId", request.AccountMasterId);
                cmd.Parameters.AddWithValue("@pContactName", request.ContactName.Trim());
                cmd.Parameters.AddWithValue("@pPhone", (object?)request.Phone ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@pEmail", (object?)request.Email ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@pUserId", request.UserId);

                conn.Open();
                using var reader = cmd.ExecuteReader();
                if (reader.Read())
                {
                    saved = new AccountMasterContactDto
                    {
                        AccountMasterContactId = reader["AccountMasterContactId"] != DBNull.Value ? Convert.ToInt64(reader["AccountMasterContactId"]) : 0,
                        AccountMasterId = reader["AccountMasterId"] != DBNull.Value ? Convert.ToInt64(reader["AccountMasterId"]) : request.AccountMasterId,
                        IsPrimary = reader["IsPrimary"] != DBNull.Value && Convert.ToBoolean(reader["IsPrimary"]),
                        ContactName = reader["ContactName"]?.ToString() ?? string.Empty,
                        RoleDesignation = reader["RoleDesignation"]?.ToString() ?? string.Empty,
                        Department = reader["Department"]?.ToString() ?? string.Empty,
                        Phone = reader["Phone"]?.ToString() ?? string.Empty,
                        Phone2 = reader["Phone2"]?.ToString() ?? string.Empty,
                        Email = reader["Email"]?.ToString() ?? string.Empty,
                        Email2 = reader["Email2"]?.ToString() ?? string.Empty,
                        ContactDate = reader["ContactDate"] != DBNull.Value ? Convert.ToDateTime(reader["ContactDate"]).ToString("yyyy-MM-dd") : string.Empty,
                        IsActive = reader["IsActive"] == DBNull.Value || Convert.ToBoolean(reader["IsActive"]),
                    };
                }

                return Ok(new { code = 200, message = "Contact added successfully.", data = saved });
            }
            catch (Exception ex)
            {
                ExceptionLog.WriteErrorLog(ex);
                return Ok(new { code = 500, message = ex.Message, data = (object?)null });
            }
        }
        #endregion

    }
}
