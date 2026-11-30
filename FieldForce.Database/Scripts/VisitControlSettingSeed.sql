-- ============================================================================
-- FieldForceConnect: Visit Management (FormId = 205) ADD ControlSettingMaster Seed
-- Idempotent: skips any (FormId=205, PageName='ADD', FieldName) already present.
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
    205, 'ADD', v.TabName, v.SectionName, v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'Visit', NULL,
    NULL, v.LookupSource, v.LookupQuery, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, v.IsEditable, 0, 0, v.IsMandatory,
    0, 0, 0, v.MandatoryCondition, v.MandatoryMessage,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    ('Basic', 'Header Details',      'companyMasterId',     'Dropdown',   'Company',               'numeric', 'Company',     NULL, NULL, NULL, 1,  3, 1, 0, NULL, NULL),
    ('Basic', 'Header Details',      'branchMasterId',      'Dropdown',   'Branch',                'numeric', 'Branch',      NULL, NULL, NULL, 2,  3, 1, 0, NULL, NULL),
    ('Basic', 'Header Details',      'divisionMasterId',    'Dropdown',   'Division',              'numeric', 'Division',    NULL, NULL, NULL, 3,  3, 1, 0, NULL, NULL),
    ('Basic', 'Header Details',      'categoryMasterId',    'Dropdown',   'Category',              'numeric', 'Category',    NULL, NULL, NULL, 4,  3, 1, 1, NULL, 'Category is required.'),

    ('Basic', 'Visit Details',       'accountMasterId',     'Dropdown',   'Party / Dealer',        'numeric', 'PartyDealer', NULL, NULL, NULL, 5,  4, 1, 1, NULL, 'Party / Dealer is required.'),
    ('Basic', 'Visit Details',       'cityId',              'Dropdown',   'City',                  'numeric', 'City',        NULL, NULL, NULL, 6,  4, 0, 0, NULL, NULL),
    ('Basic', 'Visit Details',       'contactPersonName',   'TextBox',    'Contact Person',        'string',  NULL,          NULL, 50,   NULL, 7,  4, 1, 1, NULL, 'Contact Person is required.'),
    ('Basic', 'Visit Details',       'architectName',       'TextBox',    'Architect Name',        'string',  NULL,          NULL, 50,   NULL, 8,  4, 1, 0, NULL, NULL),
    ('Basic', 'Visit Details',       'ddmVisitTypeId',      'Dropdown',   'Visit Type',            'numeric', 'VisitType',   NULL, NULL, NULL, 9,  4, 1, 0, NULL, NULL),
    ('Basic', 'Visit Details',       'startTime',           'Time',       'Start Time',            'string',  NULL,          NULL, NULL, NULL, 10, 2, 1, 0, NULL, NULL),
    ('Basic', 'Visit Details',       'endTime',             'Time',       'End Time',              'string',  NULL,          NULL, NULL, NULL, 11, 2, 1, 0, NULL, NULL),
    ('Basic', 'Visit Details',       'modeOfCommunication', 'Radio',      'Mode of Communication', 'numeric', NULL,          '[{"value":"0","label":"Personally"},{"value":"1","label":"Phone"},{"value":"2","label":"Email"}]', NULL, '0', 12, 6, 1, 0, NULL, NULL),
    ('Basic', 'Visit Details',       'visitDetails',        'TextArea',   'Visit Details',         'string',  NULL,          NULL, 500,  NULL, 13, 12, 1, 1, NULL, 'Visit Details is required.'),

    ('Basic', 'Status & Follow-up',  'visitStatus',         'Radio',      'Status',                'numeric', NULL,          '[{"value":"0","label":"Not Now"},{"value":"1","label":"Next Visit"},{"value":"2","label":"Close"}]', NULL, '0', 14, 6, 1, 0, NULL, NULL),
    ('Basic', 'Status & Follow-up',  'ddmStageId',          'Dropdown',   'Stage',                 'numeric', 'Stage',       NULL, NULL, NULL, 15, 6, 1, 0, NULL, NULL),
    ('Basic', 'Status & Follow-up',  'nextVisitDate',       'Date',       'Next Visit Date',       'date',    NULL,          NULL, NULL, NULL, 16, 3, 1, 0, 'visitStatus == 1', 'Next Visit Date is required.'),
    ('Basic', 'Status & Follow-up',  'nextVisitTime',       'Time',       'Next Visit Time',       'string',  NULL,          NULL, NULL, NULL, 17, 3, 1, 0, 'visitStatus == 1', 'Next Visit Time is required.'),
    ('Basic', 'Status & Follow-up',  'nextVisitSubject',    'TextBox',    'Next Visit Subject',    'string',  NULL,          NULL, 100,  NULL, 18, 6, 1, 0, 'visitStatus == 1', 'Next Visit Subject is required.'),
    ('Basic', 'Status & Follow-up',  'remarks',             'TextArea',   'Remarks',               'string',  NULL,          NULL, 500,  NULL, 19, 12, 1, 0, NULL, NULL),

    ('Basic', 'Media & Attachments', 'selfieFilePath',      'FileUpload', 'Selfie',                'string',  NULL,          NULL, 500,  NULL, 20, 4, 1, 0, NULL, NULL),
    ('Basic', 'Media & Attachments', 'filePath',            'FileUpload', 'Upload Image 1',        'string',  NULL,          NULL, 500,  NULL, 21, 4, 1, 0, NULL, NULL),
    ('Basic', 'Media & Attachments', 'filePath2',           'FileUpload', 'Upload Image 2',        'string',  NULL,          NULL, 500,  NULL, 22, 4, 1, 0, NULL, NULL),
    ('Basic', 'Media & Attachments', 'filePath3',           'FileUpload', 'Upload Image 3',        'string',  NULL,          NULL, 500,  NULL, 23, 4, 1, 0, NULL, NULL),
    ('Basic', 'Media & Attachments', 'filePath4',           'FileUpload', 'Upload Image 4',        'string',  NULL,          NULL, 500,  NULL, 24, 4, 1, 0, NULL, NULL)
) AS v(
    TabName, SectionName, FieldName, ControlType, FieldCaption, DataType, LookupSource, LookupQuery,
    MaxLength, DefaultValue, DisplayOrder, ColumnWidth, IsEditable, IsMandatory, MandatoryCondition, MandatoryMessage
)
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ControlSettingMaster c
    WHERE c.FormId = 205
      AND c.PageName = 'ADD'
      AND c.FieldName = v.FieldName
      AND c.IsDeleted = 0
);
GO
