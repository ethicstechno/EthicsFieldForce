-- ============================================================================
-- FieldForceConnect: Expense Entry (FormId = 207) ADD ControlSettingMaster Seed
-- Idempotent: skips any (FormId=207, PageName='ADD', FieldName) already present.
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
    207, 'ADD', v.TabName, v.SectionName, v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'Expense', NULL,
    NULL, v.LookupSource, NULL, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, v.IsEditable, 0, 0, v.IsMandatory,
    0, 0, 0, NULL, v.MandatoryMessage,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    ('Basic', 'Header Details',  'companyMasterId',  'Dropdown',   'Company',          'numeric', 'Company',     NULL, NULL, 1,  3, 1, 1, 'Company is required.'),
    ('Basic', 'Header Details',  'branchMasterId',   'Dropdown',   'Branch',           'numeric', 'Branch',      NULL, NULL, 2,  3, 1, 1, 'Branch is required.'),
    ('Basic', 'Header Details',  'divisionMasterId', 'Dropdown',   'Division',         'numeric', 'Division',    NULL, NULL, 3,  3, 1, 1, 'Division is required.'),
    ('Basic', 'Header Details',  'categoryMasterId', 'Dropdown',   'Category',         'numeric', 'Category',    NULL, NULL, 4,  3, 1, 1, 'Category is required.'),
    ('Basic', 'Header Details',  'expenseDate',      'Date',       'Date',             'date',    NULL,          NULL, NULL, 5,  4, 1, 1, 'Date is required.'),

    ('Basic', 'Expense Details', 'cityId',           'Dropdown',   'Place',            'numeric', 'City',        NULL, NULL, 6,  4, 1, 1, 'Place is required.'),
    ('Basic', 'Expense Details', 'expenseTypeId',    'Dropdown',   'Expense Type',     'numeric', 'ExpenseType', NULL, NULL, 7,  4, 1, 1, 'Expense Type is required.'),
    ('Basic', 'Expense Details', 'controlModeName',  'TextBox',    'Control Mode',     'string',  NULL,          100,  NULL, 8,  4, 1, 0, NULL),
    ('Basic', 'Expense Details', 'vehicleTypeName',  'TextBox',    'Vehicle Type',     'string',  NULL,          100,  NULL, 9,  4, 1, 0, NULL),
    ('Basic', 'Expense Details', 'eligibleAmount',   'Number',     'Eligible Amount',  'numeric', NULL,          NULL, '0',  10, 4, 1, 0, NULL),
    ('Basic', 'Expense Details', 'expenseAmount',    'Number',     'Expense Amount',   'numeric', NULL,          19,   '0',  11, 4, 1, 1, 'Expense Amount is required.'),
    ('Basic', 'Expense Details', 'remarks',          'TextArea',   'Expense Remarks',  'string',  NULL,          500,  NULL, 12, 12, 1, 0, NULL),

    ('Basic', 'Attachments',     'filePath1',        'FileUpload', 'Upload Image 1',   'string',  NULL,          500,  NULL, 13, 3, 1, 0, NULL),
    ('Basic', 'Attachments',     'filePath2',        'FileUpload', 'Upload Image 2',   'string',  NULL,          500,  NULL, 14, 3, 1, 0, NULL),
    ('Basic', 'Attachments',     'filePath3',        'FileUpload', 'Upload Image 3',   'string',  NULL,          500,  NULL, 15, 3, 1, 0, NULL),
    ('Basic', 'Attachments',     'filePath4',        'FileUpload', 'Upload Image 4',   'string',  NULL,          500,  NULL, 16, 3, 1, 0, NULL)
) AS v(
    TabName, SectionName, FieldName, ControlType, FieldCaption, DataType, LookupSource,
    MaxLength, DefaultValue, DisplayOrder, ColumnWidth, IsEditable, IsMandatory, MandatoryMessage
)
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ControlSettingMaster c
    WHERE c.FormId = 207
      AND c.PageName = 'ADD'
      AND c.FieldName = v.FieldName
      AND c.IsDeleted = 0
);
GO
