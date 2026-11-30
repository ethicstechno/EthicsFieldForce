using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Customer
{
    public class CatalogueRegisterModel
    {
        public long UserRegistrationId { get; set; }
        public string FirstName{ get; set; }
        public string LastName{ get; set; }
        public string Password{ get; set; }
        public string MobileNo{ get; set; }
        public string EmailId{ get; set; }
        public Int16 Type { get; set; }
        public Int16 Status { get; set; }
    }

    public class CustomerLoginModel
    {
        public string EmailId { get; set; }
        public string Password { get; set; }
    }

    public class ForgotpasswordModel
    {
        public string EmailId { get; set; }
        public string Password { get; set; }
        public string ConfirmPassword { get; set; }
    }

    public class ChangepasswordModel
    {
        public string EmailId { get; set; }

        public string OriginUrl { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }

    }
    public class CustomerLoginResponseModel
    {
        public long UserRegistrationId { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Password { get; set; }
        public string MobileNo { get; set; }
        public string EmailId { get; set; }
        public Int16 Type { get; set; }
        public Int16 Status { get; set; }
        public string AccessToken { get; set; }
       
    }

    public class VersionDetails
    {
        public int CurrentVersion { get; set; }
        public string URLName { get; set; }
        public int ApplicationType { get; set; }
        public int ForceUpdate { get; set; }
    }
}
