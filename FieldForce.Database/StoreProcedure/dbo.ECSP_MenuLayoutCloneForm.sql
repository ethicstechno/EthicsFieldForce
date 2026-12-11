IF OBJECT_ID('dbo.ECSP_MenuLayoutCloneForm', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutCloneForm;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutCloneForm]
(
    @clientId     INT = 1,
    @sourceFormId NUMERIC(18,0),
    @newFormName  VARCHAR(150)
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @TrimName VARCHAR(150) = LTRIM(RTRIM(ISNULL(@newFormName, '')));
    IF @TrimName = ''
    BEGIN
        RAISERROR('New form name is required.', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM dbo.MenuMaster WHERE MenuText = @TrimName AND DeActivated = 0)
    BEGIN
        RAISERROR('A form with this name already exists.', 16, 1);
        RETURN;
    END

    DECLARE @NewFormId NUMERIC(18,0) = (SELECT ISNULL(MAX(FormId), 235) + 1 FROM dbo.MenuMaster);

    BEGIN TRAN;

    INSERT INTO dbo.MenuMaster (
        MenuLevel, FormId, MenuText, MenuDescription, NavigationUrl,
        ParentId, Controller, Action, Class, ImageSrc, DisplayRank, DeActivated, IsApplyFormId
    )
    SELECT
        M.MenuLevel,
        @NewFormId,
        @TrimName,
        ISNULL(M.MenuDescription, @TrimName),
        M.NavigationUrl,
        M.ParentId,
        M.Controller,
        M.Action,
        M.Class,
        M.ImageSrc,
        ISNULL(M.DisplayRank, 1) + 1,
        0,
        M.IsApplyFormId
    FROM dbo.MenuMaster M
    WHERE M.FormId = @sourceFormId;

    INSERT INTO dbo.UserRoleDetails (UserRoleId, FormId, MenuType, AllowRights, AllowAdd, AllowView, AllowEdit, AllowDelete, AllowPrint)
    SELECT 1, @NewFormId, 'M', 1, 1, 1, 1, 1, 1
    WHERE NOT EXISTS (
        SELECT 1 FROM dbo.UserRoleDetails WHERE UserRoleId = 1 AND FormId = @NewFormId AND MenuType = 'M'
    );

    -- Copy non-UDF ControlSettingMaster rows so the cloned form can be customized independently
    IF OBJECT_ID('dbo.ControlSettingMaster', 'U') IS NOT NULL
    BEGIN
        INSERT INTO dbo.ControlSettingMaster (
            FormId, PageName, TabName, SectionName, ControlName, ControlType,
            FieldName, FieldCaption, DataType, TableName, TableAlias, Formula,
            LookupSource, LookupQuery, MaxLength, DefaultValue, SearchCriteria,
            ValidationExpression, ValidationType, DisplayOrder, ColumnWidth,
            IsVisible, IsEditable, IsSortable, IsFilterable, IsMandatory,
            IsSearchable, IsFrozen, IsKeyField, MandatoryCondition, MandatoryMessage,
            CanCustomizeClientWise, CanCustomizeUserRoleWise, CanCustomizeUserWise,
            IsUserDefinedField, IsActive, IsDeleted, CreatedByUserMasterId
        )
        SELECT
            @NewFormId, PageName, TabName, SectionName, ControlName, ControlType,
            FieldName, FieldCaption, DataType, TableName, TableAlias, Formula,
            LookupSource, LookupQuery, MaxLength, DefaultValue, SearchCriteria,
            ValidationExpression, ValidationType, DisplayOrder, ColumnWidth,
            IsVisible, IsEditable, IsSortable, IsFilterable, IsMandatory,
            IsSearchable, IsFrozen, IsKeyField, MandatoryCondition, MandatoryMessage,
            CanCustomizeClientWise, CanCustomizeUserRoleWise, CanCustomizeUserWise,
            IsUserDefinedField, IsActive, 0, 1
        FROM dbo.ControlSettingMaster WITH (NOLOCK)
        WHERE FormId = @sourceFormId
          AND IsDeleted = 0
          AND ISNULL(IsUserDefinedField, 0) = 0;
    END

    COMMIT TRAN;

    SELECT @NewFormId AS NewFormId, @TrimName AS MenuText;
END
GO
