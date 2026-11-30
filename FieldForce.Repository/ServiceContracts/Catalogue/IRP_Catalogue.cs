using FieldForceWeb.Model.Customer;
using FieldForceWeb.Model.Login;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.Customer
{
    public interface IRP_Catalogue
    {
        public decimal CustomerRegister(CatalogueRegisterModel model, decimal entryUserMasterId, string connectionString);
        
        public DataTable CustomerLogin(string userName, string password, string connectionString);

        public decimal ChangePassword(ForgotpasswordModel model, decimal entryUserMasterId, string connectionString);
        List<VersionDetails> VersionInfo(string currentVersion, int appType, string connectionString);
        List<ChangepasswordModel> VerifyEmail(string emailId, string connectionString);
    }
}
