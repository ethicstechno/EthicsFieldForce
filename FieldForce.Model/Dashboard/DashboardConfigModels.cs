using System;
using System.Collections.Generic;
using System.ComponentModel;

namespace FieldForceWeb.Model.Dashboard
{
    public class DashboardConfiguration
    {
        [DisplayName("DashboardConfigurationId")]
        public decimal DashboardConfigurationId { get; set; }

        [DisplayName("FormId")]
        public decimal FormId { get; set; }

        [DisplayName("DashboardComponentId")]
        public decimal DashboardComponentId { get; set; }

        [DisplayName("PlacementRowIndex")]
        public int PlacementRowIndex { get; set; }

        [DisplayName("PlacementColumnIndex")]
        public int PlacementColumnIndex { get; set; }

        [DisplayName("DisplayOrder")]
        public int DisplayOrder { get; set; }

        [DisplayName("Width")]
        public int Width { get; set; }

        [DisplayName("Height")]
        public int Height { get; set; }

        [DisplayName("SourceFormId")]
        public decimal SourceFormId { get; set; }

        [DisplayName("ClientId")]
        public decimal? ClientId { get; set; }

        [DisplayName("IsActive")]
        public bool IsActive { get; set; }

        [DisplayName("IsDeleted")]
        public bool IsDeleted { get; set; }

        [DisplayName("CreatedByUserMasterId")]
        public decimal CreatedByUserMasterId { get; set; }

        [DisplayName("CreatedDateTime")]
        public string CreatedDateTime { get; set; } = string.Empty;

        [DisplayName("CreatedDeviceId")]
        public string CreatedDeviceId { get; set; } = string.Empty;

        [DisplayName("CreatedAppVersion")]
        public string CreatedAppVersion { get; set; } = string.Empty;

        [DisplayName("UpdatedByUserMasterId")]
        public decimal? UpdatedByUserMasterId { get; set; }

        [DisplayName("UpdatedDateTime")]
        public string UpdatedDateTime { get; set; } = string.Empty;

        [DisplayName("UpdatedDeviceId")]
        public string UpdatedDeviceId { get; set; } = string.Empty;

        [DisplayName("UpdatedAppVersion")]
        public string UpdatedAppVersion { get; set; } = string.Empty;

        [DisplayName("DeletedByUserMasterId")]
        public decimal? DeletedByUserMasterId { get; set; }

        [DisplayName("DeletedDateTime")]
        public string DeletedDateTime { get; set; } = string.Empty;

        [DisplayName("DeletedDeviceId")]
        public string DeletedDeviceId { get; set; } = string.Empty;

        [DisplayName("HistoryId")]
        public decimal? HistoryId { get; set; }
    }

    public class DashboardComponent
    {
        [DisplayName("DashboardComponentId")]
        public decimal DashboardComponentId { get; set; }

        [DisplayName("ComponentTitle")]
        public string ComponentTitle { get; set; } = string.Empty;

        [DisplayName("ComponentTypeId")]
        public short ComponentTypeId { get; set; }

        [DisplayName("ResultStoreProcedure")]
        public string? ResultStoreProcedure { get; set; }

        [DisplayName("DrilldownStoreProcedure")]
        public string? DrilldownStoreProcedure { get; set; }

        [DisplayName("ResultAPIURL")]
        public string? ResultAPIURL { get; set; }

        [DisplayName("ChartSettingsJson")]
        public string? ChartSettingsJson { get; set; }

        [DisplayName("RefreshIntervalSecond")]
        public int? RefreshIntervalSecond { get; set; }

        [DisplayName("IsFilterEnabled")]
        public bool IsFilterEnabled { get; set; }

        [DisplayName("IsFullscreenEnabled")]
        public bool IsFullscreenEnabled { get; set; }

        [DisplayName("IsExcelExportEnabled")]
        public bool IsExcelExportEnabled { get; set; }

        [DisplayName("IsPdfExportEnabled")]
        public bool IsPdfExportEnabled { get; set; }

        [DisplayName("ChartType")]
        public string? ChartType { get; set; }

        [DisplayName("SourceFormId")]
        public decimal SourceFormId { get; set; }

        [DisplayName("PlacementRowIndex")]
        public int? PlacementRowIndex { get; set; }

        [DisplayName("PlacementColumnIndex")]
        public int? PlacementColumnIndex { get; set; }

        [DisplayName("DisplayOrder")]
        public int? DisplayOrder { get; set; }

        [DisplayName("Width")]
        public int? Width { get; set; }

        [DisplayName("Height")]
        public int? Height { get; set; }

        [DisplayName("MappingJson")]
        public string? MappingJson { get; set; }

        [DisplayName("MappingListJson")]
        public string? MappingListJson { get; set; }

        [DisplayName("ClientId")]
        public decimal? ClientId { get; set; }

        [DisplayName("IsActive")]
        public bool IsActive { get; set; }

        [DisplayName("IsDeleted")]
        public bool IsDeleted { get; set; }

        [DisplayName("CreatedByUserMasterId")]
        public decimal CreatedByUserMasterId { get; set; }

        [DisplayName("CreatedDateTime")]
        public string? CreatedDateTime { get; set; }

        [DisplayName("CreatedDeviceId")]
        public string? CreatedDeviceId { get; set; }

        [DisplayName("CreatedAppVersion")]
        public string? CreatedAppVersion { get; set; }

        [DisplayName("UpdatedByUserMasterId")]
        public decimal? UpdatedByUserMasterId { get; set; }

        [DisplayName("UpdatedDateTime")]
        public string? UpdatedDateTime { get; set; }

        [DisplayName("UpdatedDeviceId")]
        public string? UpdatedDeviceId { get; set; }

        [DisplayName("UpdatedAppVersion")]
        public string? UpdatedAppVersion { get; set; }

        [DisplayName("DeletedByUserMasterId")]
        public decimal? DeletedByUserMasterId { get; set; }

        [DisplayName("DeletedDateTime")]
        public string? DeletedDateTime { get; set; }

        [DisplayName("DeletedDeviceId")]
        public string? DeletedDeviceId { get; set; }

        [DisplayName("HistoryId")]
        public decimal? HistoryId { get; set; }
    }

    public class DashboardComponentFilter
    {
        [DisplayName("DashboardComponentFilterId")]
        public decimal DashboardComponentFilterId { get; set; }

        [DisplayName("DashboardComponentId")]
        public decimal DashboardComponentId { get; set; }

        [DisplayName("ControlName")]
        public string ControlName { get; set; } = string.Empty;

        [DisplayName("ControlType")]
        public string ControlType { get; set; } = string.Empty;

        [DisplayName("FieldName")]
        public string? FieldName { get; set; }

        [DisplayName("FieldCaption")]
        public string? FieldCaption { get; set; }

        [DisplayName("DataType")]
        public string? DataType { get; set; }

        [DisplayName("LookupSource")]
        public string? LookupSource { get; set; }

        [DisplayName("LookupCode")]
        public string? LookupCode { get; set; }

        [DisplayName("LookupQuery")]
        public string? LookupQuery { get; set; }

        [DisplayName("DefaultValue")]
        public string? DefaultValue { get; set; }

        [DisplayName("DefaultQuery")]
        public string? DefaultQuery { get; set; }

        [DisplayName("SearchCriteria")]
        public string? SearchCriteria { get; set; }

        [DisplayName("DisplayOrder")]
        public int DisplayOrder { get; set; }

        [DisplayName("IsActive")]
        public bool IsActive { get; set; }

        [DisplayName("IsDeleted")]
        public bool IsDeleted { get; set; }

        [DisplayName("IsMandatory")]
        public bool IsMandatory { get; set; }

        [DisplayName("DeletedByUserMasterId")]
        public decimal? DeletedByUserMasterId { get; set; }

        [DisplayName("DeletedDateTime")]
        public string? DeletedDateTime { get; set; }

        [DisplayName("DeletedDeviceId")]
        public string? DeletedDeviceId { get; set; }
    }

    public class DashboardConfigurationDetail
    {
        public DashboardConfiguration? Configuration { get; set; }
        public DashboardComponent? Component { get; set; }
        public List<DashboardComponentFilter> Filters { get; set; } = new List<DashboardComponentFilter>();
    }

    public class DashboardFilterLookupItem
    {
        public string Value { get; set; } = string.Empty;
        public string Label { get; set; } = string.Empty;
        public string Text { get; set; } = string.Empty;
    }

    public class DashboardDeleteRequest
    {
        public decimal Id { get; set; }
        public decimal DashboardComponentId { get; set; }
        public decimal FormId { get; set; }
        public decimal UserMasterId { get; set; }
        public string? DeletedDeviceId { get; set; }
    }

    public class DashboardSearchRequest
    {
        public string SearchString { get; set; } = string.Empty;
        public int PageIndex { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public decimal FormId { get; set; }
        public decimal UserMasterId { get; set; }
        public decimal UserRoleId { get; set; }
        public string? SortBy { get; set; }
        public string? SortDirection { get; set; }
        public string? FilterCriteria { get; set; }
        public string? OtherCriteria { get; set; }
    }

    public class DashboardPagedResult<T>
    {
        public int PageIndex { get; set; }
        public int PageSize { get; set; }
        public int TotalCount { get; set; }
        public List<T> Data { get; set; } = new List<T>();
    }
}
