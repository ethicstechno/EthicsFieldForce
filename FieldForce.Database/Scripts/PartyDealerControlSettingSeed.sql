-- ============================================================================
-- FieldForceConnect: Party / Dealer (FormId = 204) ADD ControlSettingMaster Seed
-- Idempotent: skips any (FormId=204, PageName='ADD', FieldName) already present.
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
    204, 'ADD', v.TabName, v.SectionName, v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'AccountMaster', NULL,
    NULL, v.LookupSource, NULL, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, v.IsEditable, 0, 0, v.IsMandatory,
    0, 0, 0, NULL, v.MandatoryMessage,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    ('Basic', 'Party Details',     'categoryMasterId',      'Dropdown',   'Category',              'numeric', 'Category',        NULL, NULL,  1,  4, 1, 1, 'Category is required.'),
    ('Basic', 'Party Details',     'accountName',           'TextBox',    'Party Account Name',    'string',  NULL,              50,   NULL,  2,  4, 1, 1, 'Party Account Name is required.'),
    ('Basic', 'Party Details',     'handledByUserId',       'Dropdown',   'Account Handle By',     'numeric', 'Users',           NULL, NULL,  3,  4, 1, 1, 'Account Handle By is required.'),
    ('Basic', 'Party Details',     'ddmRegionId',           'Dropdown',   'Region',                'numeric', 'Region',          NULL, NULL,  4,  4, 1, 1, 'Region is required.'),
    ('Basic', 'Party Details',     'ddmIndustryTypeId',     'Dropdown',   'Industry Type',         'numeric', 'IndustryType',    NULL, NULL,  5,  4, 1, 1, 'Industry Type is required.'),
    ('Basic', 'Party Details',     'ddmReferenceSourceId',  'Dropdown',   'Reference Source',      'numeric', 'ReferenceSource', NULL, NULL,  6,  4, 1, 1, 'Reference Source is required.'),

    ('Basic', 'Contact & Address', 'address',               'TextArea',   'Address',               'string',  NULL,              250,  NULL,  7,  8, 1, 1, 'Address is required.'),
    ('Basic', 'Contact & Address', 'pinCode',               'Number',     'Pin Code',              'numeric', NULL,              6,    NULL,  8,  4, 1, 0, NULL),
    ('Basic', 'Contact & Address', 'cityId',                'Dropdown',   'City',                  'numeric', 'City',            NULL, NULL,  9,  4, 1, 1, 'City is required.'),
    ('Basic', 'Contact & Address', 'phoneNo',               'PhoneInput', 'Phone No',              'string',  NULL,              10,   NULL,  10, 4, 1, 1, 'Phone No is required.'),
    ('Basic', 'Contact & Address', 'email',                 'Email',      'Email',                 'string',  NULL,              50,   NULL,  11, 4, 1, 1, 'Email is required.'),
    ('Basic', 'Contact & Address', 'contactPersonName',     'TextBox',    'Contact Person',        'string',  NULL,              50,   NULL,  12, 4, 1, 1, 'Contact Person is required.'),
    ('Basic', 'Contact & Address', 'contactPersonPhoneNo',  'PhoneInput', 'Contact Person PhoneNo','string',  NULL,              10,   NULL,  13, 4, 1, 1, 'Contact Person PhoneNo is required.'),
    ('Basic', 'Contact & Address', 'contactPersonEmail',    'Email',      'Contact Person Email',  'string',  NULL,              50,   NULL,  14, 4, 1, 0, NULL),

    ('Basic', 'Additional Info',   'remarks',               'TextArea',   'Remarks',               'string',  NULL,              500,  NULL,  15, 8, 1, 0, NULL),
    ('Basic', 'Additional Info',   'location',              'TextBox',    'Live Location',         'string',  NULL,              300,  NULL,  16, 4, 0, 0, NULL),
    ('Basic', 'Additional Info',   'filePath1',             'FileUpload', 'Upload Image 1',        'string',  NULL,              500,  NULL,  17, 3, 1, 0, NULL),
    ('Basic', 'Additional Info',   'filePath2',             'FileUpload', 'Upload Image 2',        'string',  NULL,              500,  NULL,  18, 3, 1, 0, NULL),
    ('Basic', 'Additional Info',   'filePath3',             'FileUpload', 'Upload Image 3',        'string',  NULL,              500,  NULL,  19, 3, 1, 0, NULL),
    ('Basic', 'Additional Info',   'filePath4',             'FileUpload', 'Upload Image 4',        'string',  NULL,              500,  NULL,  20, 3, 1, 0, NULL),
    ('Basic', 'Additional Info',   'isActive',              'Checkbox',   'Active',                'bit',     NULL,              NULL, '1',   21, 4, 1, 0, NULL)
) AS v (
    TabName, SectionName, FieldName, ControlType, FieldCaption, DataType, LookupSource,
    MaxLength, DefaultValue, DisplayOrder, ColumnWidth, IsEditable, IsMandatory, MandatoryMessage
)
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ControlSettingMaster existing
    WHERE existing.FormId = 204
      AND existing.PageName = 'ADD'
      AND existing.FieldName = v.FieldName
      AND existing.IsDeleted = 0
);
GO
