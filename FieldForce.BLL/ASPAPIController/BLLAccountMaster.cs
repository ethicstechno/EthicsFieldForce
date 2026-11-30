using FieldForceWeb.Helper;
using FieldForceWeb.Model.Common;
using FieldForceWeb.Repository.ServiceContracts.Dropdown;
using FieldForceWeb.Repository.Services.Dropdown;
using FieldForceWeb.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using FieldForceWeb.Repository.Services.ASPAPIController;
using FieldForceWeb.Model.ASPAPIController;
using System.Data;
using FieldForceWeb.Model.Master;
using static System.Net.WebRequestMethods;

namespace FieldForceWeb.BLL.ASPAPIController
{
    public class BLLAccountMaster
    {
        #region Private Variable

        IRP_AccountMaster rp_Dropdown;
        private readonly string connectionString = Helpers.ConnectionString;

        #endregion

        #region Constructor

        public BLLAccountMaster()
        {
            rp_Dropdown = new RP_AccountMaster();
        }
        public BLLAccountMaster(SqlDbConnection context)
        {
            rp_Dropdown = new RP_AccountMaster(context);
        }

        #endregion

        #region Public Method

        public StatusCode GetPartyDealerList(FixedPayload model)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetPartyDealerList(model, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetPartyDealerDetails(AccountMasterListGet accountMasterList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetPartyDealerDetails(accountMasterList, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode PartyDealerInsertUpdate(AccountMaster accountMaster)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            string msgg = "Added";
            try
            {
                #region File Path set

                string accountMasterFilePath1 = string.Empty;
                if (accountMaster != null && accountMaster.FilePath1 != null)
                {
                    if (accountMaster.FilePath1 != "")
                    {
                        if (accountMaster.FilePath1.Contains("AccountFilePath"))
                        {
                            accountMaster.FilePath1 = accountMaster.FilePath1.Replace(Helpers.BaseAPIPathURL + "/", "");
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
                            accountMaster.FilePath2 = accountMaster.FilePath2.Replace(Helpers.BaseAPIPathURL + "/", "");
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
                            accountMaster.FilePath3 = accountMaster.FilePath3.Replace(Helpers.BaseAPIPathURL + "/", "");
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

                            accountMaster.FilePath4 = accountMaster.FilePath4.Replace(Helpers.BaseAPIPathURL + "/", "");
                            accountMasterFilePath4 = accountMaster.FilePath4;
                        }
                        else
                        {
                            accountMasterFilePath4 = GetAccountFilePath(accountMaster.FilePath4);
                        }
                    }
                }
                accountMaster.FilePath4 = accountMasterFilePath4;

                #endregion

                if (accountMaster.AccountMasterId > 0)
                {
                    msgg = "Updated";
                }
                rp_Dropdown = new RP_AccountMaster(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                try
                {
                    accountMaster.AccountMasterId = rp_Dropdown.PartyDealerInsertUpdate(accountMaster, connectionString);
                    if (accountMaster.AccountMasterId == 0)
                    {
                        context.RollbackTransaction();
                        accountMaster.Success = false;
                        accountMaster.ReturnMessage = "Something went wrong. Please contact the administration.";
                        statusCode.Data = accountMaster;
                        statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                        statusCode.Message = "Something went wrong. Please contact the administration.";
                        statusCode.Error.Code = "ACCNTMASTR406";
                        statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                        return statusCode;
                    }
                    context.CommitTransaction();

                    accountMaster.Success = true;
                    accountMaster.ReturnMessage = "Account " + msgg + " Succesfully.";
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Account " + msgg + " Succesfully.";
                }
                catch (Exception ex)
                {
                    if (ex.Message.Contains("S :"))
                    {
                        accountMaster.AccountMasterId = Convert.ToInt64(0);
                        accountMaster.Success = true;
                        accountMaster.ReturnMessage = "Account " + msgg + " Succesfully.";
                        context.CommitTransaction();
                        statusCode.Data = accountMaster;
                        statusCode.Code = (int)HttpStatusCode.OK;
                        statusCode.Message = "Account " + msgg + " Succesfully.";
                    }
                    else
                    {
                        context.RollbackTransaction();
                        accountMaster.Success = false;
                        accountMaster.ReturnMessage = ex.Message.ToString();
                        statusCode.Data = accountMaster;
                        statusCode.Code = (int)HttpStatusCode.InternalServerError;
                        statusCode.Error = new Error();
                        statusCode.Error.GetExceptionError(ex.Message);
                        ExceptionLog.WriteErrorLog(ex);
                    }
                }

            }
            catch (Exception ex)
            {
                accountMaster.Success = false;
                accountMaster.ReturnMessage = ex.Message.ToString();
                statusCode.Data = accountMaster;
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Error = new Error();
                statusCode.Error.GetExceptionError(ex.Message);
                ExceptionLog.WriteErrorLog(ex);
            }
            return statusCode;
        }

        public StatusCode GetPartyDealerSearchList(GetPartySearchListModel accountMasterList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetPartyDealerSearchList(accountMasterList, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }

        public StatusCode PartyDealerDelete(AccountMasterListDelete accountMaster)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Dropdown = new RP_AccountMaster(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                accountMaster.AccountMasterId = rp_Dropdown.AccountMasterDelete(accountMaster, connectionString);
                if (accountMaster.AccountMasterId == 0)
                {
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = "Something went wrong. Please contact the administration.";
                    accountMaster.AccountMasterId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                accountMaster.Success = true;
                accountMaster.ReturnMessage = "Account Deleted Succesfully.";
                statusCode.Data = accountMaster;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Account Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    accountMaster.Success = true;
                    accountMaster.ReturnMessage = "Account Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Account Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode GetCategoryMasterList(CategoryMasterGet categoryMaster)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetCategoryMasterList(categoryMaster, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetDropDownValueList(DropDownValueGet dropDownValue)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetDropDownValueList(dropDownValue, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetCityStateCountryList(CityStateCountryGet cityStateCountry)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetCityStateCountryList(cityStateCountry, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }

        #endregion

        #region "Public/Private Functions"
        private string GetAccountFilePath(string accountFilePathString)
        {
            string accountFilePath = "";
            var myfilename = string.Format(@"{0}", Guid.NewGuid());           
            accountFilePath = Path.Combine(Helpers.AccountFilePath, myfilename + ".jpeg");         
            string accountReturnFilePath = accountFilePath.Replace(@"wwwroot/", "");
            if (accountFilePathString == "" || accountFilePathString.ToLower() == "string")
            {
                accountReturnFilePath = "";
            }
            else
            {
                accountFilePathString = accountFilePathString.Substring(accountFilePathString.IndexOf(',') + 1);
                var bytess = Convert.FromBase64String(accountFilePathString);
                using (var imageFile = new FileStream(accountFilePath, FileMode.Create))
                {
                    imageFile.Write(bytess, 0, bytess.Length);
                    imageFile.Flush();
                }
            }
            var pathToRemove = Helpers.UserPhotosPath;
            if (accountFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            pathToRemove = Helpers.BaseAPIPathURL;
            if (accountFilePath.StartsWith(pathToRemove) && pathToRemove.Trim() != "")
            {
                accountReturnFilePath = accountReturnFilePath.Replace(pathToRemove, "");
            }
            return accountReturnFilePath;

        }        

        #endregion

        #region un-used API
        public StatusCode GetVisitAccountMaster(AccountMasterListGet accountMasterList)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetVisitAccountMaster(accountMasterList, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetAccountMasterDetails(AccountMasterListGet accountMaster)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetAccountMasterDetails(accountMaster, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode GetAccountMaster(AccountMasterGet accountMaster)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.GetAccountMaster(accountMaster, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;
        }
        public StatusCode AccountMasterAdd(AccountMaster accountMaster)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Dropdown = new RP_AccountMaster(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                accountMaster.AccountMasterId = rp_Dropdown.AccountMasterAdd(accountMaster, connectionString);
                if (accountMaster.AccountMasterId == 0)
                {
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = "Something went wrong. Please contact the administration.";
                    context.RollbackTransaction();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                accountMaster.Success = true;
                accountMaster.ReturnMessage = "Account Added Succesfully.";
                statusCode.Data = accountMaster;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Account Added Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    accountMaster.AccountMasterId = Convert.ToInt64(0);
                    accountMaster.Success = true;
                    accountMaster.ReturnMessage = "Account Added Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Account Added Succesfully.";

                }
                else
                {
                    context.RollbackTransaction();
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode AccountMasterUpdate(AccountMaster accountMaster)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Dropdown = new RP_AccountMaster(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                accountMaster.AccountMasterId = rp_Dropdown.AccountMasterUpdate(accountMaster, connectionString);
                if (accountMaster.AccountMasterId == 0)
                {
                    context.RollbackTransaction();
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = accountMaster;
                    return statusCode;
                }
                context.CommitTransaction();
                accountMaster.Success = true;
                accountMaster.ReturnMessage = "Account updates Succesfully.";
                statusCode.Data = accountMaster;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Account updates Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    accountMaster.Success = true;
                    accountMaster.ReturnMessage = "Account updates Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Account updates Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode AccountMasterInsertUpdate(AccountMaster accountMaster)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Dropdown = new RP_AccountMaster(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                accountMaster.AccountMasterId = rp_Dropdown.AccountMasterInsertUpdate(accountMaster, connectionString);
                if (accountMaster.AccountMasterId == 0)
                {
                    context.RollbackTransaction();
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = "Something went wrong. Please contact the administration.";
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                accountMaster.Success = true;
                accountMaster.ReturnMessage = "Account Added Succesfully.";
                statusCode.Data = accountMaster;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Account Added Succesfully.";

            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    accountMaster.AccountMasterId = Convert.ToInt64(0);
                    accountMaster.Success = true;
                    accountMaster.ReturnMessage = "Account Added Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Account Added Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode AccountMasterDelete(AccountMasterListDelete accountMaster)
        {
            SqlDbConnection context = new SqlDbConnection();
            StatusCode statusCode = new StatusCode();
            try
            {
                rp_Dropdown = new RP_AccountMaster(context);
                context.BeginTransaction(connectionString, IsolationLevel.Serializable);
                accountMaster.AccountMasterId = rp_Dropdown.AccountMasterDelete(accountMaster, connectionString);
                if (accountMaster.AccountMasterId == 0)
                {
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = "Something went wrong. Please contact the administration.";
                    accountMaster.AccountMasterId = Convert.ToInt64(0);
                    context.RollbackTransaction();
                    statusCode.Data = 0;
                    statusCode.Code = (int)HttpStatusCode.NotAcceptable;
                    statusCode.Message = "Something went wrong. Please contact the administration.";
                    statusCode.Error.Code = "ACCNTMASTR406";
                    statusCode.Error.Message = "Something went wrong. Please contact the administration.";
                    return statusCode;
                }
                context.CommitTransaction();

                accountMaster.Success = true;
                accountMaster.ReturnMessage = "Account Deleted Succesfully.";
                statusCode.Data = accountMaster;
                statusCode.Code = (int)HttpStatusCode.OK;
                statusCode.Message = "Account Deleted Succesfully.";
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("S :"))
                {
                    accountMaster.Success = true;
                    accountMaster.ReturnMessage = "Account Deleted Succesfully.";
                    context.CommitTransaction();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = "Account Deleted Succesfully.";
                }
                else
                {
                    context.RollbackTransaction();
                    accountMaster.Success = false;
                    accountMaster.ReturnMessage = ex.Message.ToString();
                    statusCode.Data = accountMaster;
                    statusCode.Code = (int)HttpStatusCode.InternalServerError;
                    statusCode.Error = new Error();
                    statusCode.Error.GetExceptionError(ex.Message);
                    ExceptionLog.WriteErrorLog(ex);
                }
            }
            return statusCode;
        }
        public StatusCode ShippingAddressGet(ShippingAddress shippingAddressGet)
        {
            StatusCode statusCode = new StatusCode();
            try
            {
                var result = rp_Dropdown.ShippingAddressGet(shippingAddressGet, connectionString);
                if (result != null && result.Count > 0)
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataFound;
                    statusCode.Data = result;
                    return statusCode;
                }
                else
                {
                    statusCode.Code = (int)HttpStatusCode.OK;
                    statusCode.Message = MessageResources.DataNotFound;
                    return statusCode;
                }
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
                statusCode.Code = (int)HttpStatusCode.InternalServerError;
                statusCode.Message = e.Message;
            }

            return statusCode;


        }

        #endregion
    }
}
