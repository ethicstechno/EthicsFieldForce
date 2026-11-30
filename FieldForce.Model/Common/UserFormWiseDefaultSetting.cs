
namespace FieldForceWeb.Model.Common
{
    public class UserFormWiseDefaultSetting
    {
        public long UserFormWiseDefaultSettingId { get; set; }
        public long UserId { get; set; }
        public long FormId { get; set; }
        public long CompanyMasterId { get; set; }
        public long BranchMasterId { get; set; }
        public long DivisionMasterId { get; set; }
        public long CategoryMasterId { get; set; }
        public long AccountMasterId { get; set; }
    }
    public class UserFormWisePayLoad
    {
        public long UserId { get; set; }
        public long FormId { get; set; }
        public long CompanyMasterId { get; set; }
        public string ParameterString { get; set; }
    }
}
