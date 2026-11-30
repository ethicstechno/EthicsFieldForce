-- ============================================================================
-- FieldForceConnect: Users (FormId = 11) ADD ControlSettingMaster Seed
-- Removes old placeholder ('userName', 'email', 'mobileNo') ADD rows for FormId=11
-- and idempotently inserts all 31 Users fields across 4 sections.
-- ============================================================================

UPDATE dbo.ControlSettingMaster
SET FieldName = 'companyEmailId',
    FieldCaption = 'Company Email',
    UpdatedByUserMasterId = 1,
    UpdatedDateTime = GETDATE()
WHERE FormId = 11
  AND PageName = 'LIST'
  AND FieldName = 'email'
  AND IsDeleted = 0;

UPDATE dbo.ControlSettingMaster
SET FieldName = 'companyMobileNo',
    FieldCaption = 'Company Mobile',
    UpdatedByUserMasterId = 1,
    UpdatedDateTime = GETDATE()
WHERE FormId = 11
  AND PageName = 'LIST'
  AND FieldName = 'mobileNo'
  AND IsDeleted = 0;

UPDATE dbo.ControlSettingMaster
SET IsDeleted = 1,
    IsActive = 0,
    UpdatedByUserMasterId = 1,
    UpdatedDateTime = GETDATE()
WHERE FormId = 11
  AND PageName = 'ADD'
  AND FieldName IN ('userName', 'email', 'mobileNo')
  AND IsDeleted = 0;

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
    11, 'ADD', NULL, v.SectionName, v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'Users', NULL,
    NULL, v.LookupSource, v.LookupQuery, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, v.IsEditable, 0, 0, v.IsMandatory,
    0, 0, 0, NULL, v.MandatoryMessage,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    -- Section 1: Role, Name & Personal Details
    ('Role, Name & Personal Details', 'roleId',            'Dropdown',   'Role',                  'numeric', 'UserRole',          NULL, NULL, NULL,  1,  4, 1, 1, 'Role is required.'),
    ('Role, Name & Personal Details', 'firstName',         'TextBox',    'First Name',            'string',  NULL,                NULL, 50,   NULL,  2,  4, 1, 1, 'First Name is required.'),
    ('Role, Name & Personal Details', 'middleName',        'TextBox',    'Middle Name',           'string',  NULL,                NULL, 50,   NULL,  3,  4, 1, 0, NULL),
    ('Role, Name & Personal Details', 'lastName',          'TextBox',    'Last Name',             'string',  NULL,                NULL, 50,   NULL,  4,  4, 1, 1, 'Last Name is required.'),
    ('Role, Name & Personal Details', 'personalEmailId',   'Email',      'Personal Email',        'string',  NULL,                NULL, 50,   NULL,  5,  4, 1, 1, 'Personal Email is required.'),
    ('Role, Name & Personal Details', 'personalMobileNo',  'PhoneInput', 'Personal Mobile',       'string',  NULL,                NULL, 10,   NULL,  6,  4, 1, 1, 'Personal Mobile is required.'),
    ('Role, Name & Personal Details', 'companyEmailId',    'Email',      'Company Email',         'string',  NULL,                NULL, 50,   NULL,  7,  4, 1, 1, 'Company Email is required.'),
    ('Role, Name & Personal Details', 'companyMobileNo',   'PhoneInput', 'Company Mobile',        'string',  NULL,                NULL, 10,   NULL,  8,  4, 1, 1, 'Company Mobile is required.'),
    ('Role, Name & Personal Details', 'photo',             'FileUpload', 'Photo (Max 100KB)',     'string',  NULL,                NULL, 500,  NULL,  9, 12, 1, 0, NULL),

    -- Section 2: Address & Work Location (HQ)
    ('Address & Work Location (HQ)',  'address',           'TextArea',   'Address',               'string',  NULL,                NULL, 200,  NULL, 10, 12, 1, 1, 'Address is required.'),
    ('Address & Work Location (HQ)',  'pinCode',           'TextBox',    'Pin Code',              'string',  NULL,                NULL, 10,   NULL, 11,  4, 1, 1, 'Pin Code is required.'),
    ('Address & Work Location (HQ)',  'countryId',         'Dropdown',   'Country',               'numeric', 'Country',           NULL, NULL, NULL, 12,  4, 1, 1, 'Country is required.'),
    ('Address & Work Location (HQ)',  'stateId',           'Dropdown',   'State',                 'numeric', 'State',             NULL, NULL, NULL, 13,  4, 1, 1, 'State is required.'),
    ('Address & Work Location (HQ)',  'cityId',            'Dropdown',   'City',                  'numeric', 'City',              NULL, NULL, NULL, 14,  4, 1, 1, 'City is required.'),
    ('Address & Work Location (HQ)',  'zoneId',            'Dropdown',   'Zone / Region',         'numeric', 'Zone',              NULL, NULL, NULL, 15,  4, 1, 1, 'Zone / Region is required.'),
    ('Address & Work Location (HQ)',  'hqCityId',          'Dropdown',   'Work Location (HQ City)','numeric','City',              NULL, NULL, NULL, 16,  4, 1, 0, NULL),
    ('Address & Work Location (HQ)',  'hqLatitude',        'TextBox',    'Work Location Latitude','string',  NULL,                NULL, 12,   NULL, 17,  4, 1, 1, 'Work Location Latitude is required.'),
    ('Address & Work Location (HQ)',  'hqLongitude',       'TextBox',    'Work Location Longitude','string', NULL,                NULL, 12,   NULL, 18,  4, 1, 1, 'Work Location Longitude is required.'),

    -- Section 3: Organization, Hierarchy & Expense Rules
    ('Organization, Hierarchy & Expense Rules', 'erpEmployeeId',                 'TextBox',  'ERP EmployeeId',                'string',  NULL,                NULL, 10,   NULL, 19,  4, 1, 1, 'ERP EmployeeId is required.'),
    ('Organization, Hierarchy & Expense Rules', 'departmentId',                  'Dropdown', 'Department',                    'numeric', 'Department',        NULL, NULL, NULL, 20,  4, 1, 1, 'Department is required.'),
    ('Organization, Hierarchy & Expense Rules', 'designationId',                 'Dropdown', 'Designation',                   'numeric', 'Designation',       NULL, NULL, NULL, 21,  4, 1, 1, 'Designation is required.'),
    ('Organization, Hierarchy & Expense Rules', 'reportingToId',                 'Dropdown', 'Reporting To',                  'numeric', 'Users',             NULL, NULL, NULL, 22,  4, 1, 1, 'Reporting To is required.'),
    ('Organization, Hierarchy & Expense Rules', 'userCategoryGradeId',           'Dropdown', 'User Grade',                    'numeric', 'UserCategoryGrade', NULL, NULL, NULL, 23,  4, 1, 0, NULL),
    ('Organization, Hierarchy & Expense Rules', 'expenseAuthorizeBy',            'Dropdown', 'Expense Authority',             'numeric', 'Users',             NULL, NULL, NULL, 24,  4, 1, 0, NULL),
    ('Organization, Hierarchy & Expense Rules', 'expenseAuthorizeDesignationId', 'Dropdown', 'Expense Authority Designation', 'numeric', 'Designation',       NULL, NULL, NULL, 25,  4, 1, 0, NULL),

    -- Section 4: Login & Device Settings
    ('Login & Device Settings', 'password',       'Password', 'Password',         'string',  NULL, NULL, 15,   NULL, 26,  4, 1, 1, 'Password is required.'),
    ('Login & Device Settings', 'imeiNumber',     'TextBox',  'IMEI Number',      'string',  NULL, NULL, 20,   NULL, 27,  4, 1, 0, NULL),
    ('Login & Device Settings', 'webAppUIType',   'Dropdown', 'Web App UI Type',  'numeric', NULL, '[{"value":"1","label":"Field Users"},{"value":"2","label":"Dealer"}]', NULL, '1',  28,  4, 1, 0, NULL),
    ('Login & Device Settings', 'enableWebLogin', 'Checkbox', 'Enable Web Login', 'bit',     NULL, NULL, NULL, '1',  29,  4, 1, 0, NULL),
    ('Login & Device Settings', 'isActive',       'Checkbox', 'Active',           'bit',     NULL, NULL, NULL, '1',  30,  4, 1, 0, NULL)
) AS v (
    SectionName, FieldName, ControlType, FieldCaption, DataType, LookupSource, LookupQuery,
    MaxLength, DefaultValue, DisplayOrder, ColumnWidth, IsEditable, IsMandatory, MandatoryMessage
)
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ControlSettingMaster existing
    WHERE existing.FormId = 11
      AND existing.PageName = 'ADD'
      AND existing.FieldName = v.FieldName
      AND existing.IsDeleted = 0
);
GO
