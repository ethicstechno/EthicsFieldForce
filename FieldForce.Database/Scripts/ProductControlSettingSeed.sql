USE [EthicsFieldForce]
GO
-- ============================================================================
-- Product (FormId = 233) ControlSettingMaster Seed (LIST & ADD)
-- Matches dbo.ControlSettingMaster exact schema + spProduct_ListAll / spProduct_InsertUpdate
-- ============================================================================
SET NOCOUNT ON;

DECLARE @FormId INT = 233;

-- Clean existing Product (233) settings so LIST & ADD match cleanly
DELETE c
FROM dbo.ControlSettingClient c
INNER JOIN dbo.ControlSettingMaster m ON m.ControlSettingMasterId = c.ControlSettingMasterId
WHERE m.FormId = @FormId;

DELETE FROM dbo.ControlSettingMaster WHERE FormId = @FormId;

-- 1. LIST Columns (FormId = 233, PageName = 'LIST')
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
    @FormId, 'LIST', NULL, 'General Information', v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'ProductMaster', NULL,
    NULL, NULL, NULL, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, 0, v.IsSortable, v.IsFilterable, v.IsMandatory,
    v.IsSearchable, 0, 0, NULL, NULL,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    ('productName',       'TextBox',  'Product Name',      'string',  100,  NULL, 1,  180, 1, 1, 1, 1),
    ('productGroup',      'TextBox',  'Product Group',     'string',  100,  NULL, 2,  150, 1, 1, 0, 1),
    ('unit',              'TextBox',  'Unit',              'string',  50,   NULL, 3,  100, 1, 1, 0, 1),
    ('altUnit',           'TextBox',  'AltUnit',           'string',  50,   NULL, 4,  100, 1, 1, 0, 1),
    ('conversionFactor',  'Number',   'Conversion Factor', 'decimal', NULL, '1',  5,  130, 1, 0, 0, 0),
    ('mrp',               'Number',   'MRP',               'decimal', NULL, '0',  6,  100, 1, 0, 0, 0),
    ('salesPrice1',       'Number',   'Sales Price1',      'decimal', NULL, '0',  7,  110, 1, 0, 0, 0),
    ('salesPrice2',       'Number',   'Sales Price2',      'decimal', NULL, '0',  8,  110, 1, 0, 0, 0),
    ('isActive',          'CheckBox', 'Status',            'bit',     NULL, '1',  9,  90,  1, 1, 0, 0),
    ('imgFilePath',       'File',     'Image',             'string',  500,  NULL, 10, 90,  0, 0, 0, 0),
    ('catalogueFilePath', 'File',     'Catalogue Image',   'string',  500,  NULL, 11, 120, 0, 0, 0, 0)
) AS v(
    FieldName, ControlType, FieldCaption, DataType, MaxLength, DefaultValue,
    DisplayOrder, ColumnWidth, IsSortable, IsFilterable, IsMandatory, IsSearchable
);

-- 2. ADD / EDIT Fields (FormId = 233, PageName = 'ADD')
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
    @FormId, 'ADD', 'Basic', 'General Information', v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'ProductMaster', NULL,
    NULL, v.LookupSource, NULL, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, 1, 0, 0, v.IsMandatory,
    0, 0, 0, NULL, v.MandatoryMessage,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    ('productName',       'TextBox',  'Product Name',      'string',  NULL,                 100,  NULL, 1, 6,  1, 'Product Name is required.'),
    ('productGroupId',    'Dropdown', 'Product Group',     'decimal', 'ProductGroupMaster', NULL, '0',  2, 6,  1, 'Product Group is required.'),
    ('unit',              'Dropdown', 'Unit',              'string',  'Unit',               50,   NULL, 3, 4,  1, 'Unit is required.'),
    ('altUnit',           'Dropdown', 'Alt. Unit',         'string',  'AltUnit',            50,   NULL, 4, 4,  1, 'Alt. Unit is required.'),
    ('conversionFactor',  'Number',   'Conversion Factor', 'decimal', NULL,                 NULL, '1',  5, 4,  1, 'Conversion Factor is required.'),
    ('mrp',               'Number',   'MRP',               'decimal', NULL,                 NULL, '0',  6, 4,  0, NULL),
    ('salesPrice1',       'Number',   'Sales Price1',      'decimal', NULL,                 NULL, '0',  7, 4,  0, NULL),
    ('salesPrice2',       'Number',   'Sales Price2',      'decimal', NULL,                 NULL, '0',  8, 4,  0, NULL),
    ('isActive',          'CheckBox', 'Active',            'bit',     NULL,                 NULL, '1',  9, 12, 0, NULL)
) AS v(
    FieldName, ControlType, FieldCaption, DataType, LookupSource, MaxLength, DefaultValue,
    DisplayOrder, ColumnWidth, IsMandatory, MandatoryMessage
);

SELECT ControlSettingMasterId, PageName, FieldName, FieldCaption, ControlType, LookupSource, DisplayOrder, ColumnWidth, IsMandatory
FROM dbo.ControlSettingMaster
WHERE FormId = @FormId
ORDER BY PageName, DisplayOrder;
GO
