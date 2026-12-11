-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for Zone & Clone ControlSettings
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblZoneMaster if missing
IF COL_LENGTH('dbo.tblZoneMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblZoneMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblZoneMaster_SourceFormId] DEFAULT ((15));
END
GO

-- 2. Update ECSP_MenuLayoutCloneForm (copy ControlSettingMaster as well)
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
        M.MenuLevel, @NewFormId, @TrimName, ISNULL(M.MenuDescription, @TrimName), M.NavigationUrl,
        M.ParentId, M.Controller, M.Action, M.Class, M.ImageSrc, ISNULL(M.DisplayRank, 1) + 1, 0, M.IsApplyFormId
    FROM dbo.MenuMaster M
    WHERE M.FormId = @sourceFormId;

    INSERT INTO dbo.UserRoleDetails (UserRoleId, FormId, MenuType, AllowRights, AllowAdd, AllowView, AllowEdit, AllowDelete, AllowPrint)
    SELECT 1, @NewFormId, 'M', 1, 1, 1, 1, 1, 1
    WHERE NOT EXISTS (
        SELECT 1 FROM dbo.UserRoleDetails WHERE UserRoleId = 1 AND FormId = @NewFormId AND MenuType = 'M'
    );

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

-- 3. Update spZoneMaster_ListAll
IF OBJECT_ID('dbo.spZoneMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE dbo.spZoneMaster_ListAll;
GO

CREATE PROCEDURE [dbo].[spZoneMaster_ListAll]
    @pZoneID INT,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    SET NOCOUNT ON;

    IF @pZoneID <> 0 AND NOT EXISTS (SELECT 1 FROM dbo.tblZoneMaster WITH (NOLOCK) WHERE ZoneID = @pZoneID)
    BEGIN
        RAISERROR('Invalid Zone', 16, 1);
        RETURN;
    END

    SELECT
        TM.ZoneID,
        TM.ZoneName,
        TM.IsActive,
        ISNULL(TM.SourceFormId, 15) AS SourceFormId,
        CASE WHEN TM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
    FROM dbo.tblZoneMaster TM WITH (NOLOCK)
    WHERE (@pZoneID = 0 OR TM.ZoneID = @pZoneID)
      AND (@pIsActive = -1 OR TM.IsActive = @pIsActive)
      AND (@pSourceFormId = 0 OR ISNULL(TM.SourceFormId, 15) = @pSourceFormId)
      AND TM.IsDeleted = 0
    ORDER BY TM.ZoneID DESC;
END
GO

-- 4. Update spZoneMaster_Add
IF OBJECT_ID('dbo.spZoneMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE dbo.spZoneMaster_Add;
GO

CREATE PROCEDURE [dbo].[spZoneMaster_Add]
    @pZoneID INT OUTPUT,
    @pZoneName VARCHAR(50),
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 15
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1 FROM dbo.tblZoneMaster WITH (NOLOCK)
            WHERE ZoneName = @pZoneName AND IsActive = 1 AND IsDeleted = 0
              AND ISNULL(SourceFormId, 15) = ISNULL(NULLIF(@pSourceFormId, 0), 15)
        )
        BEGIN
            RAISERROR('Zone already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1 FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy AND IsActive = 1 AND IsDeleted = 0
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 3);
        END

        SELECT @pZoneID = ISNULL(MAX(ZoneID), 0) + 1 FROM dbo.tblZoneMaster WITH (NOLOCK);

        INSERT INTO dbo.tblZoneMaster
            (ZoneID, ZoneName, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, UpdateBy, UpdateDateTime, DeleteBy, DeleteDateTime, SourceFormId)
        VALUES
            (@pZoneID, @pZoneName, @pIsActive, 0, 1, @pCreateBy, @dCurrDateTime, 0, '', 0, '', ISNULL(NULLIF(@pSourceFormId, 0), 15));

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(), @ErrorSeverity INT = ERROR_SEVERITY(), @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 5. Update spZoneMaster_Update
IF OBJECT_ID('dbo.spZoneMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE dbo.spZoneMaster_Update;
GO

CREATE PROCEDURE [dbo].[spZoneMaster_Update]
    @pZoneID INT,
    @pZoneName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 15
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1 FROM dbo.tblZoneMaster WITH (NOLOCK)
            WHERE ZoneName = @pZoneName AND ZoneID <> @pZoneID AND IsDeleted = 0
              AND ISNULL(SourceFormId, 15) = ISNULL(NULLIF(@pSourceFormId, 0), 15)
        )
        BEGIN
            RAISERROR('Zone already exists!', 16, 1);
        END

        IF NOT EXISTS (
            SELECT 1 FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pUpdateBy AND IsActive = 1 AND IsDeleted = 0
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 4);
        END

        UPDATE dbo.tblZoneMaster WITH (ROWLOCK)
        SET ZoneName = @pZoneName,
            IsActive = @pIsActive,
            CommandID = 2,
            UpdateBy = @pUpdateBy,
            UpdateDateTime = @dCurrDateTime
        WHERE ZoneID = @pZoneID;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(), @ErrorSeverity INT = ERROR_SEVERITY(), @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO
