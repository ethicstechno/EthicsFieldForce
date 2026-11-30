using FieldForceWeb.Model.ASPAPIController;
using FieldForceWeb.Model.DropDown;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Dropdown
{
    public interface IRP_Dropdown
    {
        List<DropdownMasterDetails> DropdownMasterDetailsGet(string dropdownName, string parameterString, string connectionString);
        public DataSet GetProductSearchListGet(FixedPayload productSearchList, string connectionString);
    }
}
