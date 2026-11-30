using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Login
{
    public class LoginModel
    {
        public string userEmailId { get; set; }
        public string password { get; set; }
    }

    public class LoginResponseModel
    {       
        public string grant_type { get; set; }
        public string refresh_token { get; set; }
        public string client_id { get; set; }
        public string client_secret { get; set; }
        public int RoleId { get; set; }
        public decimal UserID { get; set; }
        public string UserName { get; set; }
        public string Password { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }        
        public string PersonalEmailId { get; set; }
        public string PersonalMobileNo { get; set; }
        public string CompanyEmailId { get; set; }
        public string CompanyMobileNo { get; set; }
        public bool IsActive { get; set; }
        public string EmployeeID { get; set; }
        public string LastLoginDateTime { get; set; }        
        public string UserPhoto { get; set; }
        public string CreateDateTime { get; set; }
        public string RoleName { get; set; }
        public string DepartmentName { get; set; }
        public string DesignationName { get; set; }
        public int LocationUpdateInterval { get; set; }
		public string OriginUrl { get; set; }
        public long ERPEmployeeId { get; set; }
        public decimal HQLongitude { get; set; }
        public decimal HQLatitude { get; set; }
        public Int16 WebAppUIType { get; set; }
        public string? Token { get; set; }
        public string? Jti { get; set; }

    }

    public class CompanyDetailsResponse
    {
        public long CustomerRegistrationId { get; set; }
        public string CustomerName { get; set; }
        public string CustomerId { get; set; }
        public long NoofUsers { get; set; }
        public string APIHostingServer { get; set; }
        public string WEBHostingServer { get; set; }
        public string AppColourCode1 { get; set; }
        public string AppColourCode2 { get; set; }
        public string LogoFilePath { get; set; }
        public string LastSyncDateTime { get; set; }
        public bool IsActive { get; set; }
        public string RegistredMobileNo { get; set; }
        public long UserId { get; set; }
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
        public decimal HQLatitude { get; set; }
        public decimal HQLongitude { get; set; }        
    }

    public class CompanyDetailsPayload
    {
        public string RegistredMobileNo { get; set; }        
    }

    public class LoginWithCompanyModel
    {
        public string registrationNo { get; set; }
        public string password { get; set; }
        public int IsRedirectForm { get; set; }
        public string redirectForm { get; set; }
    }
}
