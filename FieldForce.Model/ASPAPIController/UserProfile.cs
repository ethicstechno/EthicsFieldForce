using FieldForceWeb.Model.Master;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Model.ASPAPIController
{
    public class UserProfile : ResponseMessage
    {
        public string UserId { get; set; }
        public string UserName { get; set; }
        public string IMEINumber { get; set; }
        public string Photo { get; set; }
        public string FirstName { get; set; }
        public string MiddleName { get; set; }
        public string LastName { get; set; }
        public string CountryId { get; set; }
        public string CountryName { get; set; }
        public string StateId { get; set; }
        public string StateName { get; set; }
        public string ZoneId { get; set; }
        public string ZoneName { get; set; }
        public string CityId { get; set; }
        public string CityName { get; set; }
        public string PinCode { get; set; }
        public string Address { get; set; }
        public string PersonalEmailId { get; set; }
        public string PersonalMobileNo { get; set; }
        public string Password { get; set; }
        public bool IsActive { get; set; }
        public string IsDeleted { get; set; }
        public string CommandId { get; set; }
        public string CreateBy { get; set; }
        public string CreateDateTime { get; set; }
        public string UpdateBy { get; set; }
        public string UpdateDateTime { get; set; }
        public string LastLoginDateTime { get; set; }        
        public string PhoneModelNo { get; set; }
        public string PhoneBrandName { get; set; }
        public string PhoneOSVersion { get; set; }
        public string BatteryPercentage { get; set; }
        public string DeviceToken { get; set; }
    }

    public class User
    {
        public long UserId { get; set; }
        public string UserName { get; set; }
        public string Email { get; set; }
        public string MobileNo { get; set; }
        public string RoleName { get; set; }
        public bool IsActive { get; set; }
        public string DataStatus { get; set; }
    }

    public class Country
    {
        public long CountryId { get; set; }
        public string CountryName { get; set; }
    }


    public class State
    {
        public long StateId { get; set; }
        public long CountryId { get; set; }
        public string StateName { get; set; }
    }

    public class City
    {
        public long StateId { get; set; }
        public long CityId { get; set; }
        public string CityName { get; set; }
    }

    public class Zone
    {
        public long ZoneId { get; set; }
        public string ZoneName { get; set; }
    }
}
