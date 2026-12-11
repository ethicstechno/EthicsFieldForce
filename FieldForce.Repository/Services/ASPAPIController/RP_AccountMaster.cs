using FieldForceWeb.Helper;
using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.DropDown;
using FieldForceWeb.Model.Master;
using FieldForceWeb.Repository.ServiceContracts.ASPAPIController;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.Services.ASPAPIController
{
    public class RP_AccountMaster : IRP_AccountMaster
    {
        #region Private Variable

        private readonly SqlDbConnection context;

        #endregion

        #region Constructor

        public RP_AccountMaster()
        {
            context = new SqlDbConnection();
        }

        public RP_AccountMaster(SqlDbConnection _context)
        {
            context = _context;
        }

        #endregion

        #region Public Method

        public List<AccountMasterPartyDealerList> GetPartyDealerList(FixedPayload model, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMasterPartyDealerList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", model.AccountMasterId);
                parameter.AddParam("@pUserId", model.UserId);
                parameter.AddParam("@pParameterString", model.ParameterString);
                parameter.AddParam("@pPageNo", model.PageNo);
                parameter.AddParam("@pmultiplyFigure", model.MultiplyFigure);
                parameter.AddParam("@pSourceFormId", model.SourceFormId, DbType.Int64);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                 return dtAccountMasterDetails.ConvertToList<AccountMasterPartyDealerList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<AccountMasterPartyDealerList>();
        }
        public List<AccountMasterList> GetPartyDealerDetails(AccountMasterListGet accountMasterList, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMasterList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMasterList.AccountMasterId);
                parameter.AddParam("@pUserId", accountMasterList.UserId);
                parameter.AddParam("@pParameterString", accountMasterList.ParameterString);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<AccountMasterList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<AccountMasterList>();
        }
        public long PartyDealerInsertUpdate(AccountMaster accountMaster, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMaster_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMaster.AccountMasterId);
                parameter.AddParam("@pCategoryMasterId", accountMaster.CategoryMasterId, DbType.Int64);
                parameter.AddParam("@pAccountName", accountMaster.AccountName);
                parameter.AddParam("@pAddress", accountMaster.Address);
                parameter.AddParam("@pPinCode", accountMaster.PinCode, DbType.Int64);
                parameter.AddParam("@pCityId", accountMaster.CityId, DbType.Int64);
                parameter.AddParam("@pPhoneNo", accountMaster.PhoneNo);
                parameter.AddParam("@pEmail", accountMaster.Email);
                parameter.AddParam("@pContactPersonName", accountMaster.ContactPersonName);
                parameter.AddParam("@pContactPersonPhoneNo", accountMaster.ContactPersonPhoneNo);
                parameter.AddParam("@pContactPersonEmail", accountMaster.ContactPersonEmail);
                parameter.AddParam("@pParentAccountMasterId", accountMaster.ParentAccountMasterId, DbType.Int64);
                parameter.AddParam("@pHandledByUserId", accountMaster.HandledByUserId, DbType.Int64);
                parameter.AddParam("@pRemarks", accountMaster.Remakrs);
                parameter.AddParam("@pLatitude", accountMaster.Latitude, DbType.Decimal);
                parameter.AddParam("@pLongitude", accountMaster.Longitude, DbType.Decimal);
                parameter.AddParam("@pLocation", accountMaster.Location);
                parameter.AddParam("@pUserId", accountMaster.UserId, DbType.Int64);
                parameter.AddParam("@pDDMRegionId", accountMaster.DDMRegionId, DbType.Decimal);
                parameter.AddParam("@pDDMIndustryTypeId", accountMaster.DDMIndustryTypeId, DbType.Decimal);
                parameter.AddParam("@pDDMReferenceSourceId", accountMaster.DDMReferenceSourceId, DbType.Decimal);
                parameter.AddParam("@pFilePath1", accountMaster.FilePath1);
                parameter.AddParam("@pFilePath2", accountMaster.FilePath2);
                parameter.AddParam("@pFilePath3", accountMaster.FilePath3);
                parameter.AddParam("@pFilePath4", accountMaster.FilePath4);
                parameter.AddParam("@pParameterString", accountMaster.ParameterString);
                parameter.AddParam("@pSourceFormId", accountMaster.SourceFormId > 0 ? accountMaster.SourceFormId : 204, DbType.Int64);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    accountMaster.AccountMasterId = Convert.ToInt64(arrayList[0]);
                }
                return accountMaster.AccountMasterId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<PartyDealerSearchListResponse> GetPartyDealerSearchList(GetPartySearchListModel accountMasterList, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spPartyDealerSearchList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMasterList.AccountMasterId);
                parameter.AddParam("@pUserId", accountMasterList.UserId);
                parameter.AddParam("@pParameterString", accountMasterList.ParameterString);
                parameter.AddParam("@pPageNo", accountMasterList.PageNo);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<PartyDealerSearchListResponse>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<PartyDealerSearchListResponse>();
        }
        public long PartyDealerDelete(AccountMasterListDelete accountMaster, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMaster.AccountMasterId);
                parameter.AddParam("@pUserId", accountMaster.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", accountMaster.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    accountMaster.AccountMasterId = Convert.ToInt64(arrayList[0]);
                }
                return accountMaster.AccountMasterId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<CategoryMaster> GetCategoryMasterList(CategoryMasterGet categoryMaster, string connectionString)
        {
            DataTable dtCategoryMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMasterCategory_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCategoryMasterId", categoryMaster.CategoryMasterId);
                parameter.AddParam("@pUserId", categoryMaster.UserId);
                parameter.AddParam("@pParameterString", categoryMaster.ParameterString);
                context.FillDataTable(connectionString, dtCategoryMasterDetails, parameter);
                return dtCategoryMasterDetails.ConvertToList<CategoryMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<CategoryMaster>();
        }
        public List<DropDownValue> GetDropDownValueList(DropDownValueGet dropDownValue, string connectionString)
        {
            DataTable dtDropDownValueDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spDropDownValueList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pDropDownValueId", dropDownValue.DropDownValueId);
                parameter.AddParam("@pDropDownFieldName", dropDownValue.DropDownFieldName);
                parameter.AddParam("@pUserId", dropDownValue.UserId);
                parameter.AddParam("@pParameterString", dropDownValue.ParameterString);
                context.FillDataTable(connectionString, dtDropDownValueDetails, parameter);
                return dtDropDownValueDetails.ConvertToList<DropDownValue>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<DropDownValue>();
        }
        public List<CityStateCountry> GetCityStateCountryList(CityStateCountryGet cityStateCountry, string connectionString)
        {
            DataTable dtCityStateCountryDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spCityStateCountry_ListAll";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pCityId", cityStateCountry.CityId);
                parameter.AddParam("@pUserId", cityStateCountry.UserId);
                parameter.AddParam("@pParameterString", cityStateCountry.ParameterString);
                context.FillDataTable(connectionString, dtCityStateCountryDetails, parameter);
                return dtCityStateCountryDetails.ConvertToList<CityStateCountry>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<CityStateCountry>();
        }

        #endregion

        #region un-used API

        public List<AccountMasterList> GetVisitAccountMaster(AccountMasterListGet accountMasterList, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMasterList_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMasterList.AccountMasterId);
                parameter.AddParam("@pUserId", accountMasterList.UserId);
                parameter.AddParam("@pParameterString", accountMasterList.ParameterString);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<AccountMasterList>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<AccountMasterList>();
        }
        public List<AccountMaster> GetAccountMasterDetails(AccountMasterListGet accountMaster, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMasterDetails_Get";  // when you are remove code then also remove this sp from database
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMaster.AccountMasterId);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<AccountMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<AccountMaster>();
        }
        public List<AccountMaster> GetAccountMaster(AccountMasterGet accountMaster, string connectionString)
        {
            DataTable dtAccountMasterDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMaster_ListAll";  // when you are remove code then also remove this sp from database
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMaster.AccountMasterId);
                parameter.AddParam("@pUserId", accountMaster.AccountMasterId);
                parameter.AddParam("@pLatitude", accountMaster.AccountMasterId);
                parameter.AddParam("@pLongitude", accountMaster.AccountMasterId);
                context.FillDataTable(connectionString, dtAccountMasterDetails, parameter);
                return dtAccountMasterDetails.ConvertToList<AccountMaster>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }

            return new List<AccountMaster>();
        }
        public long AccountMasterAdd(AccountMaster accountMaster, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMaster_Add";  // when you are remove code then also remove this sp from database
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", 0);
                parameter.AddParam("@pCategoryMasterId", accountMaster.CategoryMasterId, DbType.Int64);
                parameter.AddParam("@pAccountName", accountMaster.AccountName);
                parameter.AddParam("@pAddress", accountMaster.Address);
                parameter.AddParam("@pPinCode", accountMaster.PinCode, DbType.Int64);
                parameter.AddParam("@pCityId", accountMaster.CityId, DbType.Int64);
                parameter.AddParam("@pPhoneNo", accountMaster.PhoneNo);
                parameter.AddParam("@pEmail", accountMaster.Email);
                parameter.AddParam("@pContactPersonName", accountMaster.ContactPersonName);
                parameter.AddParam("@pContactPersonPhoneNo", accountMaster.ContactPersonPhoneNo);
                parameter.AddParam("@pContactPersonEmail", accountMaster.ContactPersonEmail);
                parameter.AddParam("@pParentAccountMasterId", accountMaster.ParentAccountMasterId, DbType.Int64);
                parameter.AddParam("@pHandledByUserId", accountMaster.HandledByUserId, DbType.Int64);
                parameter.AddParam("@pRemarks", accountMaster.Remakrs);
                parameter.AddParam("@pLatitude", accountMaster.Latitude, DbType.Decimal);
                parameter.AddParam("@pLongitude", accountMaster.Longitude, DbType.Decimal);
                parameter.AddParam("@pLocation", accountMaster.Location);
                parameter.AddParam("@pUserId", accountMaster.UserId, DbType.Int64);
                parameter.AddParam("@pDDMRegionId", accountMaster.DDMRegionId, DbType.Decimal);
                parameter.AddParam("@pDDMIndustryTypeId", accountMaster.DDMIndustryTypeId, DbType.Decimal);
                parameter.AddParam("@pDDMReferenceSourceId", accountMaster.DDMReferenceSourceId, DbType.Decimal);
                parameter.AddParam("@pFilePath1", accountMaster.FilePath1);
                parameter.AddParam("@pFilePath2", accountMaster.FilePath2);
                parameter.AddParam("@pFilePath3", accountMaster.FilePath3);
                parameter.AddParam("@pFilePath4", accountMaster.FilePath4);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    accountMaster.AccountMasterId = Convert.ToInt64(arrayList[0]);
                }
                return accountMaster.AccountMasterId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long AccountMasterUpdate(AccountMaster accountMaster, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMaster_Update";  // when you are remove code then also remove this sp from database
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMaster.AccountMasterId);
                parameter.AddParam("@pCategoryMasterId", accountMaster.CategoryMasterId, DbType.Int64);
                parameter.AddParam("@pAccountName", accountMaster.AccountName);
                parameter.AddParam("@pAddress", accountMaster.Address);
                parameter.AddParam("@pPinCode", accountMaster.PinCode, DbType.Int64);
                parameter.AddParam("@pCityId", accountMaster.CityId, DbType.Int64);
                parameter.AddParam("@pPhoneNo", accountMaster.PhoneNo);
                parameter.AddParam("@pEmail", accountMaster.Email);
                parameter.AddParam("@pContactPersonName", accountMaster.ContactPersonName);
                parameter.AddParam("@pContactPersonPhoneNo", accountMaster.ContactPersonPhoneNo);
                parameter.AddParam("@pContactPersonEmail", accountMaster.ContactPersonEmail);
                parameter.AddParam("@pParentAccountMasterId", accountMaster.ParentAccountMasterId, DbType.Int64);
                parameter.AddParam("@pHandledByUserId", accountMaster.HandledByUserId, DbType.Int64);
                parameter.AddParam("@pRemarks", accountMaster.Remakrs);
                parameter.AddParam("@pLatitude", accountMaster.Latitude, DbType.Decimal);
                parameter.AddParam("@pLongitude", accountMaster.Longitude, DbType.Decimal);
                parameter.AddParam("@pLocation", accountMaster.Location);
                parameter.AddParam("@pUserId", accountMaster.UserId, DbType.Int64);
                parameter.AddParam("@pDDMRegionId", accountMaster.DDMRegionId, DbType.Decimal);
                parameter.AddParam("@pDDMIndustryTypeId", accountMaster.DDMIndustryTypeId, DbType.Decimal);
                parameter.AddParam("@pDDMReferenceSourceId", accountMaster.DDMReferenceSourceId, DbType.Decimal);
                parameter.AddParam("@pFilePath1", accountMaster.FilePath1);
                parameter.AddParam("@pFilePath2", accountMaster.FilePath2);
                parameter.AddParam("@pFilePath3", accountMaster.FilePath3);
                parameter.AddParam("@pFilePath4", accountMaster.FilePath4);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    accountMaster.AccountMasterId = Convert.ToInt64(arrayList[0]);
                }
                return accountMaster.AccountMasterId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long AccountMasterInsertUpdate(AccountMaster accountMaster, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMaster_InsertUpdate";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMaster.AccountMasterId);
                parameter.AddParam("@pCategoryMasterId", accountMaster.CategoryMasterId, DbType.Int64);
                parameter.AddParam("@pAccountName", accountMaster.AccountName);
                parameter.AddParam("@pAddress", accountMaster.Address);
                parameter.AddParam("@pPinCode", accountMaster.PinCode, DbType.Int64);
                parameter.AddParam("@pCityId", accountMaster.CityId, DbType.Int64);
                parameter.AddParam("@pPhoneNo", accountMaster.PhoneNo);
                parameter.AddParam("@pEmail", accountMaster.Email);
                parameter.AddParam("@pContactPersonName", accountMaster.ContactPersonName);
                parameter.AddParam("@pContactPersonPhoneNo", accountMaster.ContactPersonPhoneNo);
                parameter.AddParam("@pContactPersonEmail", accountMaster.ContactPersonEmail);
                parameter.AddParam("@pParentAccountMasterId", accountMaster.ParentAccountMasterId, DbType.Int64);
                parameter.AddParam("@pHandledByUserId", accountMaster.HandledByUserId, DbType.Int64);
                parameter.AddParam("@pRemarks", accountMaster.Remakrs);
                parameter.AddParam("@pLatitude", accountMaster.Latitude, DbType.Decimal);
                parameter.AddParam("@pLongitude", accountMaster.Longitude, DbType.Decimal);
                parameter.AddParam("@pLocation", accountMaster.Location);
                parameter.AddParam("@pUserId", accountMaster.UserId, DbType.Int64);
                parameter.AddParam("@pDDMRegionId", accountMaster.DDMRegionId, DbType.Decimal);
                parameter.AddParam("@pDDMIndustryTypeId", accountMaster.DDMIndustryTypeId, DbType.Decimal);
                parameter.AddParam("@pDDMReferenceSourceId", accountMaster.DDMReferenceSourceId, DbType.Decimal);
                parameter.AddParam("@pFilePath1", accountMaster.FilePath1);
                parameter.AddParam("@pFilePath2", accountMaster.FilePath2);
                parameter.AddParam("@pFilePath3", accountMaster.FilePath3);
                parameter.AddParam("@pFilePath4", accountMaster.FilePath4);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);

                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    accountMaster.AccountMasterId = Convert.ToInt64(arrayList[0]);
                }
                return accountMaster.AccountMasterId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public long AccountMasterDelete(AccountMasterListDelete accountMaster, string connectionString)
        {
            try
            {
                Parameter parameter = new Parameter();
                parameter.CommandText = "spAccountMaster_Delete";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", accountMaster.AccountMasterId);
                parameter.AddParam("@pUserId", accountMaster.UserId, DbType.Int64);
                parameter.AddParam("@pParameterString", accountMaster.ParameterString);
                parameter.AddParam("@pReturnValue", 0, DbType.Int64, ParameterDirection.Output);
                ArrayList arrayList = context.ExecuteNonQuery(connectionString, parameter);
                if (arrayList != null && arrayList.Count > 0)
                {
                    accountMaster.AccountMasterId = Convert.ToInt64(arrayList[0]);
                }
                return accountMaster.AccountMasterId;
            }
            catch (Exception)
            {
                throw;
            }
        }
        public List<ShippingAddressGet> ShippingAddressGet(ShippingAddress shippingAddressGet, string connectionString)
        {
            DataTable dtAccountDetails = new DataTable();
            try
            {
                SqlDbConnection context = new SqlDbConnection();
                Parameter parameter = new Parameter();
                parameter.CommandText = "spShippingAddress_Get";
                parameter.CommandType = CommandType.StoredProcedure;
                parameter.AddParam("@pAccountMasterId", shippingAddressGet.AccountMasterId);
                parameter.AddParam("@pUserId", shippingAddressGet.UserId);
                parameter.AddParam("@pParameterString", shippingAddressGet.ParameterString);
                parameter.AddParam("@pPageNo", shippingAddressGet.PageNo);
                context.FillDataTable(connectionString, dtAccountDetails, parameter);
                return dtAccountDetails.ConvertToList<ShippingAddressGet>();
            }
            catch (Exception e)
            {
                ExceptionLog.WriteErrorLog(e);
            }
            return new List<ShippingAddressGet>();
        }
        #endregion
    }
}
