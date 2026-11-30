-- ============================================================================
-- FieldForceConnect: Tour Plan (FormId = 206) ADD ControlSettingMaster Seed
-- Idempotent: skips any (FormId=206, PageName='ADD', FieldName) already present.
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
    206, 'ADD', v.TabName, v.SectionName, v.FieldName, v.ControlType,
    v.FieldName, v.FieldCaption, v.DataType, 'TourPlan', NULL,
    NULL, v.LookupSource, NULL, v.MaxLength, v.DefaultValue,
    NULL, NULL, NULL,
    v.DisplayOrder, v.ColumnWidth, 1, v.IsEditable, 0, 0, v.IsMandatory,
    0, 0, 0, NULL, v.MandatoryMessage,
    1, 1, 1, 0,
    1, 0, 1, GETDATE(), NULL
FROM (VALUES
    ('Basic', 'Tour Plan Details', 'planDate',        'Date',     'Selected Date',  'date',    NULL,          NULL, NULL, 1, 4,  1, 1, 'Selected Date is required.'),
    ('Basic', 'Tour Plan Details', 'accountMasterId', 'Dropdown', 'Party / Dealer', 'numeric', 'PartyDealer', NULL, NULL, 2, 4,  1, 0, NULL),
    ('Basic', 'Tour Plan Details', 'cityId',          'Dropdown', 'City',           'numeric', 'City',        NULL, NULL, 3, 4,  1, 0, NULL),
    ('Basic', 'Tour Plan Details', 'purpose',         'TextBox',  'Purpose',        'string',  NULL,          500,  NULL, 4, 12, 1, 0, NULL),
    ('Basic', 'Tour Plan Details', 'remarks',         'TextArea', 'Remarks',        'string',  NULL,          500,  NULL, 5, 12, 1, 0, NULL)
) AS v(
    TabName, SectionName, FieldName, ControlType, FieldCaption, DataType, LookupSource,
    MaxLength, DefaultValue, DisplayOrder, ColumnWidth, IsEditable, IsMandatory, MandatoryMessage
)
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ControlSettingMaster c
    WHERE c.FormId = 206
      AND c.PageName = 'ADD'
      AND c.FieldName = v.FieldName
      AND c.IsDeleted = 0
);
GO
