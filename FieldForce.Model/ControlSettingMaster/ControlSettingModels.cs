namespace FieldForceWeb.Model.ControlSettingMaster
{
    public class ControlSettingItem
    {
        public decimal ControlSettingMasterId { get; set; }
        public decimal? ControlSettingClientId { get; set; }
        public decimal? ControlSettingRoleId { get; set; }
        public decimal FormId { get; set; }
        public string? PageName { get; set; } = "ADD";
        public string? TabName { get; set; }
        public string? SectionName { get; set; } = "General Information";
        public string ControlName { get; set; } = string.Empty;
        public string ControlType { get; set; } = "TextBox";
        public string FieldName { get; set; } = string.Empty;
        public string FieldCaption { get; set; } = string.Empty;
        public string? DataType { get; set; } = "string";
        public string? TableName { get; set; }
        public string? TableAlias { get; set; }
        public string? Formula { get; set; }
        public string? LookupSource { get; set; }
        public string? LookupQuery { get; set; }
        public string? LookupOptions { get; set; }
        public string? LookupValuesJson { get; set; }
        public int? MaxLength { get; set; }
        public string? DefaultValue { get; set; }
        public string? SearchCriteria { get; set; }
        public string? ValidationExpression { get; set; }
        public string? ValidationType { get; set; }
        public int DisplayOrder { get; set; } = 1;
        public int ColumnWidth { get; set; } = 4; // 4 = 1/3 width (3-col), 8 = 2/3, 12 = full width
        public bool IsVisible { get; set; } = true;
        public bool IsEditable { get; set; } = true;
        public bool IsSortable { get; set; } = true;
        public bool IsFilterable { get; set; } = true;
        public bool IsMandatory { get; set; }
        public bool? IsSearchable { get; set; }
        public bool? IsFrozen { get; set; }
        public bool? IsKeyField { get; set; }
        public string? MandatoryCondition { get; set; }
        public string? MandatoryMessage { get; set; }
        public bool? IsUserDefinedField { get; set; }
        public int? RedirectFormId { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class ControlSettingUserRequest
    {
        public decimal UserMasterId { get; set; }
        public decimal ControlSettingMasterId { get; set; }
        public int DisplayOrder { get; set; } = 1;
        public int ColumnWidth { get; set; } = 4;
        public bool IsVisible { get; set; } = true;
    }

    public class ControlSettingRoleRequest
    {
        public decimal UserRoleId { get; set; }
        public decimal? ControlSettingMasterId { get; set; }
        public decimal? ControlSettingClientId { get; set; }
        public bool IsVisible { get; set; } = true;
        public bool IsEditable { get; set; } = true;
        public decimal UserId { get; set; } = 1;
    }

    public class ControlSettingClientRequest
    {
        public decimal ControlSettingClientId { get; set; }
        public decimal? ControlSettingMasterId { get; set; }
        public decimal FormId { get; set; }
        public string? PageName { get; set; } = "ADD";
        public string? TabName { get; set; }
        public string? SectionName { get; set; } = "General Information";
        public string? ControlName { get; set; }
        public string ControlType { get; set; } = "TextBox";
        public string FieldName { get; set; } = string.Empty;
        public string FieldCaption { get; set; } = string.Empty;
        public string? DataType { get; set; } = "string";
        public string? TableName { get; set; }
        public string? Formula { get; set; }
        public string? LookupSource { get; set; }
        public string? LookupOptions { get; set; }
        public string? DefaultValue { get; set; }
        public int? MaxLength { get; set; }
        public int DisplayOrder { get; set; } = 1;
        public int ColumnWidth { get; set; } = 4;
        public bool IsVisible { get; set; } = true;
        public bool IsEditable { get; set; } = true;
        public bool IsMandatory { get; set; }
        public string? MandatoryCondition { get; set; }
        public string? MandatoryMessage { get; set; }
        public bool IsUserDefinedField { get; set; }
        public decimal UserId { get; set; } = 1;
    }

    public class ControlSettingDeleteRequest
    {
        public decimal Id { get; set; }
        public decimal FormId { get; set; }
        public decimal ControlSettingMasterId { get; set; }
        public decimal UserId { get; set; } = 1;
    }

    public class HeaderUdfSaveRequest
    {
        public string TableName { get; set; } = string.Empty;
        public string KeyColumnName { get; set; } = string.Empty;
        public decimal KeyId { get; set; }
        public string UdfColumns { get; set; } = string.Empty;
        public string UdfValues { get; set; } = string.Empty;
        public string UdfUpdateValues { get; set; } = string.Empty;
        public decimal UserId { get; set; } = 1;
    }
}
