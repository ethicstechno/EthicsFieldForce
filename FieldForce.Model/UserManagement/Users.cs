using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.Users
{    
    public class Users
    {
        public decimal UserId { get; set; }
        public decimal ApplicationId { get; set; }
        public int RoleId { get; set; }
        public string Photo { get; set; }
        public string FirstName { get; set; }
        public string MiddleName { get; set; }
        public string LastName { get; set; }
        public short CountryId { get; set; }
        public decimal StateId { get; set; }
        public decimal ZoneId { get; set; }
        public decimal CityId { get; set; }
        public string PinCode { get; set; }
        public string Address { get; set; }
        public string PersonalEmailId { get; set; }
        public string PersonalMobileNo { get; set; }
        public string CompanyEmailId { get; set; }
        public string CompanyMobileNo { get; set; }
        public string EmployeeId { get; set; }
        public string ERPEmployeeId { get; set; }
        public decimal DepartmentId { get; set; }
        public decimal DesignationId { get; set; }
        public decimal ReportingToId { get; set; }
        public decimal UserCategoryGradeId { get; set; }
        public decimal UserTypeId { get; set; }
        public decimal ExpenseAuthorizeBy { get; set; }
        public decimal ExpenseAuthorizeDesignationId { get; set; }
        public string Password { get; set; }
        public bool IsActive { get; set; }
        public int IsDeleted { get; set; }
        public int CommandId { get; set; }
        public string CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public string LastLoginDateTime { get; set; }
        public decimal HQCityId { get; set; }
        public decimal HQLatitude { get; set; }
        public decimal HQLongitude { get; set; }
        public string RoleName { get; set; }
        public string IMEINumber { get; set; }

        public string DataStatus { get; set; }
        public string PhotoAttachmentFileName { get; set; }
        public string UserName { get; set; }
        public string ReportingToName { get; set; }
        public Int16 WebAppUIType { get; set; }
        public bool EnableWebLogin { get; set; }
        public long SourceFormId { get; set; } = 11;
    }

   
}
