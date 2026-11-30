using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_AccountMaster
    {
        public List<AccountMasterPartyDealerList> GetPartyDealerList(FixedPayload model, string connectionString);
        public List<AccountMasterList> GetPartyDealerDetails(AccountMasterListGet accountMasterList, string connectionString);
        public long PartyDealerInsertUpdate(AccountMaster accountMaster, string connectionString);
        public List<PartyDealerSearchListResponse> GetPartyDealerSearchList(GetPartySearchListModel accountMasterList, string connectionString);
        public long PartyDealerDelete(AccountMasterListDelete accountMaster, string connectionString);
        public List<CategoryMaster> GetCategoryMasterList(CategoryMasterGet categoryMaster, string connectionString);
        public List<DropDownValue> GetDropDownValueList(DropDownValueGet dropDownValue, string connectionString);
        public List<CityStateCountry> GetCityStateCountryList(CityStateCountryGet cityStateCountry, string connectionString);

        #region un-used API

        public List<AccountMasterList> GetVisitAccountMaster(AccountMasterListGet accountMasterList, string connectionString);
        public List<AccountMaster> GetAccountMasterDetails(AccountMasterListGet accountMaster, string connectionString);
        public List<AccountMaster> GetAccountMaster(AccountMasterGet accountMaster, string connectionString);
        public long AccountMasterAdd(AccountMaster accountMaster, string connectionString);
        public long AccountMasterUpdate(AccountMaster accountMaster, string connectionString);
        public long AccountMasterInsertUpdate(AccountMaster accountMaster, string connectionString);
        public long AccountMasterDelete(AccountMasterListDelete accountMaster, string connectionString);
        public List<ShippingAddressGet> ShippingAddressGet(ShippingAddress shippingAddressGet, string connectionString);

        #endregion

    }
}
