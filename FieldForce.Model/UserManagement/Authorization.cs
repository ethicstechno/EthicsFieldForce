namespace FieldForceWeb.Model.UserManagement
{
    public class AuthorizationApprovalPendingDetails
    {
        public decimal DocumentId { get; set; }
        public string DocumentDate { get; set; }
        public decimal CategoryMasterId { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }
        public decimal AccountMasterId { get; set; }
        public int DocumentNo { get; set; }
        public string Status { get; set; }
        public decimal TotalUnitQty { get; set; }
        public decimal TotalAltUnitQty { get; set; }
        public decimal TotalAmount { get; set; }
        public string BillToParty { get; set; }
        public string ShipToParty { get; set; }
        public string BranchName { get; set; }
        public string CategoryName { get; set; }
        public decimal ProductCount { get; set; }
    }

    public class AuthorizationApprovalLeavePendingDetails
    {
        public decimal DocumentId { get; set; }
        public decimal LeaveApplicationId { get; set; }
        public string UserName { get; set; }
        public string LeaveApplicationDate { get; set; }
        public string LeaveFromDate { get; set; }
        public string LeaveToDate { get; set; }
        public int TotalLeaveDays { get; set; }
        public string LeaveTypeName { get; set; }
        public string CompanyName { get; set; }
        public string BranchName { get; set; }
        public string CategoryName { get; set; }
        public string DivisionName { get; set; }
        public string LeaveReason { get; set; }
        public string ReportingToUserName { get; set; }
        public decimal CategoryMasterId { get; set; }
        public decimal CompanyMasterId { get; set; }
        public decimal BranchMasterId { get; set; }      
        public string Status { get; set; }      
    }
    public class ApproveForAuthorize
    {
        public decimal loginUserId { get; set; } = 0;
        public List<AuthorizeApprove> AuthorizeApprove { get; set; } = new List<AuthorizeApprove>();
}
    public class AuthorizeApprove
    {
        public decimal DocumentId { get; set; }
        public string Remarks { get; set; }
        public bool IsApprove { get; set; }
        public string DocumentName { get; set; }        
    }
    public class AuthorizeApproveResponse
    {
        public decimal ExpenseId { get; set; }
        public decimal UserId { get; set; }
        public string Remarks { get; set; }
        public bool IsApprove { get; set; }
        public string DocumentName { get; set; }
        public bool Success { get; set; }
        public string ReturnMessage { get; set; }
    }
    public class AuthorizationDetails
    {
        public long UserMasterId { get; set; }
        public string DocumentName { get; set; }
        public string ParameterString { get; set; }
    }

    public class ApprovalCountDetails
    {
        public int DocumentCount { get; set; }
        public string DocumentName { get; set; }
        public int formId { get; set; }
    }
}