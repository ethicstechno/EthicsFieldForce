-- ============================================================================
-- FieldForceConnect: Inquiries (FormId = 212) ADD ControlSettingMaster Seed
-- Idempotent: skips any (FormId=212, PageName='ADD', FieldName) already present.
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
    212, 'ADD', v.TabName, v.SectionName, v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'Inquiry', NULL,
    NULL, v.LookupSource, v.LookupQuery, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, v.IsEditable, 0, 0, v.IsMandatory,
    0, 0, 0, NULL, v.MandatoryMessage,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    ('Basic', 'Header Details',      'companyMasterId',            'Dropdown',   'Company',               'numeric', 'Company',     NULL, NULL, NULL, 1,  3, 1, 1, 'Company is required.'),
    ('Basic', 'Header Details',      'branchMasterId',             'Dropdown',   'Branch',                'numeric', 'Branch',      NULL, NULL, NULL, 2,  3, 1, 1, 'Branch is required.'),
    ('Basic', 'Header Details',      'divisionMasterId',           'Dropdown',   'Division',              'numeric', 'Division',    NULL, NULL, NULL, 3,  3, 1, 1, 'Division is required.'),
    ('Basic', 'Header Details',      'categoryMasterId',           'Dropdown',   'Category',              'numeric', 'Category',    NULL, NULL, NULL, 4,  3, 1, 1, 'Category is required.'),
    ('Basic', 'Header Details',      'inquiryDate',                'Date',       'Date',                  'date',    NULL,          NULL, NULL, NULL, 5,  4, 1, 1, 'Inquiry Date is required.'),

    ('Basic', 'Inquiry Details',     'accountMasterId',            'Dropdown',   'Party Name',            'numeric', 'PartyDealer', NULL, NULL, NULL, 6,  4, 1, 1, 'Party Name is required.'),
    ('Basic', 'Inquiry Details',     'contactPersonName',          'TextBox',    'Contact Person Name',   'string',  NULL,          NULL, 50,   NULL, 7,  4, 1, 0, NULL),
    ('Basic', 'Inquiry Details',     'modeOfCommunication',        'Radio',      'Mode Of Communication', 'numeric', NULL,          '[{"value":"0","label":"Personally"},{"value":"1","label":"Phone"},{"value":"2","label":"Email"}]', NULL, '0', 8, 4, 1, 0, NULL),
    ('Basic', 'Inquiry Details',     'distributorAccountMasterId', 'Dropdown',   'Distributor Name',      'numeric', 'PartyDealer', NULL, NULL, NULL, 9,  4, 1, 0, NULL),
    ('Basic', 'Inquiry Details',     'architectName',              'TextBox',    'Architect Name',        'string',  NULL,          NULL, 100,  NULL, 10, 4, 1, 0, NULL),
    ('Basic', 'Inquiry Details',     'remarks',                    'TextArea',   'Remarks',               'string',  NULL,          NULL, 500,  NULL, 11, 12, 1, 0, NULL),

    ('Basic', 'Media & Attachments', 'filePath',                   'FileUpload', 'Upload Image 1',        'string',  NULL,          NULL, 500,  NULL, 12, 3, 1, 0, NULL),
    ('Basic', 'Media & Attachments', 'filePath2',                  'FileUpload', 'Upload Image 2',        'string',  NULL,          NULL, 500,  NULL, 13, 3, 1, 0, NULL),
    ('Basic', 'Media & Attachments', 'filePath3',                  'FileUpload', 'Upload Image 3',        'string',  NULL,          NULL, 500,  NULL, 14, 3, 1, 0, NULL),
    ('Basic', 'Media & Attachments', 'filePath4',                  'FileUpload', 'Upload Image 4',        'string',  NULL,          NULL, 500,  NULL, 15, 3, 1, 0, NULL)
) AS v(
    TabName, SectionName, FieldName, ControlType, FieldCaption, DataType, LookupSource, LookupQuery,
    MaxLength, DefaultValue, DisplayOrder, ColumnWidth, IsEditable, IsMandatory, MandatoryMessage
)
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ControlSettingMaster c
    WHERE c.FormId = 212
      AND c.PageName = 'ADD'
      AND c.FieldName = v.FieldName
      AND c.IsDeleted = 0
);
GO
