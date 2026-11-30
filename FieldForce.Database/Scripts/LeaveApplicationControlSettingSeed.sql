-- ============================================================================
-- FieldForceConnect: Leave Application (FormId = 210) ADD ControlSettingMaster Seed
-- Idempotent: skips any (FormId=210, PageName='ADD', FieldName) already present.
-- ============================================================================

INSERT INTO dbo.ControlSettingMaster (
    FormId, PageName, TabName, SectionName, ControlName, ControlType,
    FieldName, FieldCaption, DataType, TableName, TableAlias,
    Formula, LookupSource, LookupQuery, MaxLength, DefaultValue,
    SearchCriteria, ValidationExpression, ValidationType,
    DisplayOrder, ColumnWidth, IsVisible, IsEditable, IsSortable, IsFilterable, IsMandatory,
    IsSearchable, IsFrozen, IsKeyField, MandatoryCondition, MandatoryMessage,
    CanCustomizeClientWise, CanCustomizeUserRoleWise, CanCustomizeUserWise, IsUserDefinedField,
    IsActive, IsDeleted, CreatedByUserMasterId, CreatedDateTime, RedirectFormId
)
SELECT
    210, 'ADD', v.TabName, v.SectionName, v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'LeaveApplication', NULL,
    NULL, v.LookupSource, NULL, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, v.IsEditable, 0, 0, v.IsMandatory,
    0, 0, 0, NULL, v.MandatoryMessage,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    ('Basic', 'Header Details', 'companyMasterId',      'Dropdown', 'Company',          'numeric', 'Company',   NULL, NULL, 1,  3, 1, 0, NULL),
    ('Basic', 'Header Details', 'branchMasterId',       'Dropdown', 'Branch',           'numeric', 'Branch',    NULL, NULL, 2,  3, 1, 0, NULL),
    ('Basic', 'Header Details', 'divisionMasterId',     'Dropdown', 'Division',         'numeric', 'Division',  NULL, NULL, 3,  3, 1, 0, NULL),
    ('Basic', 'Header Details', 'categoryMasterId',     'Dropdown', 'Category',         'numeric', 'Category',  NULL, NULL, 4,  3, 1, 0, NULL),
    ('Basic', 'Header Details', 'leaveApplicationDate', 'Date',     'Application Date', 'date',    NULL,        NULL, NULL, 5,  4, 1, 0, NULL),

    ('Basic', 'Leave Details',  'reportingToUserName',  'TextBox',  'Report To',        'string',  NULL,        100,  NULL, 6,  4, 0, 0, NULL),
    ('Basic', 'Leave Details',  'ddmLeaveTypeId',       'Dropdown', 'Leave Type',       'numeric', 'LeaveType', NULL, NULL, 7,  4, 1, 1, 'Leave Type is required.'),
    ('Basic', 'Leave Details',  'leaveBalance',         'Number',   'Leave Balance',    'numeric', NULL,        NULL, '0',  8,  4, 0, 0, NULL),
    ('Basic', 'Leave Details',  'leaveFromDate',        'Date',     'From Date',        'date',    NULL,        NULL, NULL, 9,  4, 1, 1, 'From Date is required.'),
    ('Basic', 'Leave Details',  'leaveToDate',          'Date',     'To Date',          'date',    NULL,        NULL, NULL, 10, 4, 1, 1, 'To Date is required.'),
    ('Basic', 'Leave Details',  'isHalfDayLeave',       'CheckBox', 'Half Day Leave',   'boolean', NULL,        NULL, '0',  11, 4, 1, 0, NULL),
    ('Basic', 'Leave Details',  'leaveReason',          'TextArea', 'Reason',           'string',  NULL,        500,  NULL, 12, 12, 1, 1, 'Reason is required.')
) AS v(
    TabName, SectionName, FieldName, ControlType, FieldCaption, DataType, LookupSource,
    MaxLength, DefaultValue, DisplayOrder, ColumnWidth, IsEditable, IsMandatory, MandatoryMessage
)
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ControlSettingMaster c
    WHERE c.FormId = 210
      AND c.PageName = 'ADD'
      AND c.FieldName = v.FieldName
      AND c.IsDeleted = 0
);
GO
