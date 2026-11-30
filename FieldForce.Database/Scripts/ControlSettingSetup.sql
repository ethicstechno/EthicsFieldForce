-- ============================================================================
-- FieldForceConnect: ControlSettingMaster & ControlSettingUser Setup Script
-- Matches EthicsConnect.Database\Tables\Master\Control\ControlSettingMaster.sql
-- ============================================================================

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF OBJECT_ID('dbo.ControlSettingMaster', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ControlSettingMaster](
        [ControlSettingMasterId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
        [FormId] [numeric](18, 0) NOT NULL,
        [PageName] [varchar](100) NULL,
        [TabName] [varchar](100) NULL,
        [SectionName] [varchar](100) NULL,
        [ControlName] [varchar](100) NOT NULL,
        [ControlType] [varchar](50) NOT NULL,
        [FieldName] [varchar](100) NOT NULL,
        [FieldCaption] [varchar](100) NOT NULL,
        [DataType] [varchar](50) NULL,
        [TableName] [varchar](200) NULL,
        [TableAlias] [varchar](50) NULL,
        [Formula] [varchar](1000) NULL,
        [LookupSource] [varchar](100) NULL,
        [LookupQuery] [varchar](1000) NULL,
        [MaxLength] [int] NULL,
        [DefaultValue] [varchar](250) NULL,
        [SearchCriteria] [varchar](1000) NULL,
        [ValidationExpression] [varchar](1000) NULL,
        [ValidationType] [varchar](50) NULL,
        [DisplayOrder] [int] NOT NULL CONSTRAINT [DF_ControlSettingMaster_DisplayOrder] DEFAULT ((1)),
        [ColumnWidth] [int] NOT NULL CONSTRAINT [DF_ControlSettingMaster_ColumnWidth] DEFAULT ((4)),
        [IsVisible] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_IsVisible] DEFAULT ((1)),
        [IsEditable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_IsEditable] DEFAULT ((1)),
        [IsSortable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_IsSortable] DEFAULT ((1)),
        [IsFilterable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_IsFilterable] DEFAULT ((1)),
        [IsMandatory] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_IsMandatory] DEFAULT ((0)),
        [IsSearchable] [bit] NULL,
        [IsFrozen] [bit] NULL,
        [IsKeyField] [bit] NULL,
        [MandatoryCondition] [varchar](1000) NULL,
        [MandatoryMessage] [varchar](250) NULL,
        [CanCustomizeClientWise] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_CanCustomizeClientWise] DEFAULT ((1)),
        [CanCustomizeUserRoleWise] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_CanCustomizeUserRoleWise] DEFAULT ((1)),
        [CanCustomizeUserWise] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_CanCustomizeUserWise] DEFAULT ((1)),
        [IsUserDefinedField] [bit] NULL,
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_IsActive] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_ControlSettingMaster_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [numeric](18, 0) NOT NULL CONSTRAINT [DF_ControlSettingMaster_CreatedBy] DEFAULT ((1)),
        [CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_ControlSettingMaster_CreatedDateTime] DEFAULT (GETDATE()),
        [CreatedDeviceId] [varchar](50) NULL,
        [CreatedAppVersion] [varchar](15) NULL,
        [UpdatedByUserMasterId] [numeric](18, 0) NULL,
        [UpdatedDateTime] [datetime] NULL,
        [UpdatedDeviceId] [varchar](50) NULL,
        [UpdatedAppVersion] [varchar](15) NULL,
        [DeletedByUserMasterId] [numeric](18, 0) NULL,
        [DeletedDateTime] [datetime] NULL,
        [DeletedDeviceId] [varchar](50) NULL,
        [RedirectFormId] [int] NULL,
        CONSTRAINT [PK_ControlSettingMaster] PRIMARY KEY CLUSTERED ([ControlSettingMasterId] ASC)
    );

    CREATE INDEX IX_ControlSettingMaster_Form_Page
        ON [dbo].[ControlSettingMaster] ([FormId], [PageName], [IsActive], [IsDeleted]);
END
GO

IF OBJECT_ID('dbo.ControlSettingUser', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ControlSettingUser](
        [ControlSettingUserId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
        [UserMasterId] [numeric](18, 0) NOT NULL,
        [ControlSettingMasterId] [numeric](18, 0) NOT NULL,
        [DisplayOrder] [int] NULL,
        [ColumnWidth] [int] NULL,
        [IsVisible] [bit] NULL,
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_ControlSettingUser_IsActive] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_ControlSettingUser_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [numeric](18, 0) NOT NULL CONSTRAINT [DF_ControlSettingUser_CreatedBy] DEFAULT ((1)),
        [CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_ControlSettingUser_CreatedDateTime] DEFAULT (GETDATE()),
        [CreatedDeviceId] [varchar](50) NULL,
        [CreatedAppVersion] [varchar](15) NULL,
        [UpdatedByUserMasterId] [numeric](18, 0) NULL,
        [UpdatedDateTime] [datetime] NULL,
        [UpdatedDeviceId] [varchar](50) NULL,
        [UpdatedAppVersion] [varchar](15) NULL,
        [DeletedByUserMasterId] [numeric](18, 0) NULL,
        [DeletedDateTime] [datetime] NULL,
        [DeletedDeviceId] [varchar](50) NULL,
        CONSTRAINT [PK_ControlSettingUser] PRIMARY KEY CLUSTERED ([ControlSettingUserId] ASC)
    );

    CREATE INDEX IX_ControlSettingUser_User_Master
        ON [dbo].[ControlSettingUser] ([UserMasterId], [ControlSettingMasterId], [IsActive], [IsDeleted]);
END
GO

-- ============================================================================
-- SP 1: Get ControlSettingMaster (with ControlSettingUser overrides)
-- ============================================================================
CREATE OR ALTER PROCEDURE dbo.spControlSettingMaster_Get
    @FormId     NUMERIC(18, 0),
    @UserId     NUMERIC(18, 0) = 0,
    @PageName   VARCHAR(100)   = '',
    @UserRoleId NUMERIC(18, 0) = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        m.ControlSettingMasterId,
        m.FormId,
        m.PageName,
        m.TabName,
        m.SectionName,
        m.ControlName,
        m.ControlType,
        m.FieldName,
        m.FieldCaption,
        m.DataType,
        m.TableName,
        m.TableAlias,
        m.Formula,
        m.LookupSource,
        m.LookupQuery,
        m.MaxLength,
        m.DefaultValue,
        m.SearchCriteria,
        m.ValidationExpression,
        m.ValidationType,
        COALESCE(u.DisplayOrder, m.DisplayOrder) AS DisplayOrder,
        COALESCE(u.ColumnWidth, m.ColumnWidth)   AS ColumnWidth,
        COALESCE(u.IsVisible, m.IsVisible)       AS IsVisible,
        m.IsEditable,
        m.IsSortable,
        m.IsFilterable,
        m.IsMandatory,
        m.IsSearchable,
        m.IsFrozen,
        m.IsKeyField,
        m.MandatoryCondition,
        m.MandatoryMessage,
        m.IsUserDefinedField,
        m.RedirectFormId,
        m.IsActive
    FROM dbo.ControlSettingMaster m
    LEFT JOIN dbo.ControlSettingUser u
        ON u.ControlSettingMasterId = m.ControlSettingMasterId
       AND u.UserMasterId = @UserId
       AND u.IsActive = 1
       AND u.IsDeleted = 0
       AND @UserId > 0
    WHERE m.FormId = @FormId
      AND m.IsActive = 1
      AND m.IsDeleted = 0
      AND (@PageName = '' OR m.PageName = @PageName)
    ORDER BY COALESCE(u.DisplayOrder, m.DisplayOrder), m.ControlSettingMasterId;
END
GO

-- ============================================================================
-- SP 2: Save ControlSettingUser Overrides (JSON batch)
-- ============================================================================
CREATE OR ALTER PROCEDURE dbo.spControlSettingUser_InsertUpdate
    @SettingsJson NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    MERGE dbo.ControlSettingUser AS target
    USING (
        SELECT
            UserMasterId,
            ControlSettingMasterId,
            ISNULL(DisplayOrder, 1) AS DisplayOrder,
            ISNULL(ColumnWidth, 4)  AS ColumnWidth,
            ISNULL(IsVisible, 1)    AS IsVisible
        FROM OPENJSON(@SettingsJson)
        WITH (
            UserMasterId           NUMERIC(18,0) '$.userMasterId',
            ControlSettingMasterId NUMERIC(18,0) '$.controlSettingMasterId',
            DisplayOrder           INT           '$.displayOrder',
            ColumnWidth            INT           '$.columnWidth',
            IsVisible              BIT           '$.isVisible'
        )
    ) AS src
    ON  target.UserMasterId = src.UserMasterId
    AND target.ControlSettingMasterId = src.ControlSettingMasterId
    AND target.IsDeleted = 0
    WHEN MATCHED THEN
        UPDATE SET
            target.DisplayOrder          = src.DisplayOrder,
            target.ColumnWidth           = src.ColumnWidth,
            target.IsVisible             = src.IsVisible,
            target.UpdatedByUserMasterId = src.UserMasterId,
            target.UpdatedDateTime       = GETDATE()
    WHEN NOT MATCHED THEN
        INSERT (UserMasterId, ControlSettingMasterId, DisplayOrder, ColumnWidth, IsVisible, IsActive, IsDeleted, CreatedByUserMasterId, CreatedDateTime)
        VALUES (src.UserMasterId, src.ControlSettingMasterId, src.DisplayOrder, src.ColumnWidth, src.IsVisible, 1, 0, src.UserMasterId, GETDATE());

    SELECT 200 AS Code, 'Control settings updated successfully' AS Message;
END
GO

-- ============================================================================
-- SP 3: Admin Insert/Update ControlSettingMaster Field
-- ============================================================================
CREATE OR ALTER PROCEDURE dbo.spControlSettingMaster_InsertUpdate
    @ControlSettingMasterId NUMERIC(18, 0) = 0,
    @FormId                 NUMERIC(18, 0),
    @PageName               VARCHAR(100)   = 'ADD',
    @TabName                VARCHAR(100)   = NULL,
    @SectionName            VARCHAR(100)   = 'General Information',
    @ControlName            VARCHAR(100),
    @ControlType            VARCHAR(50)    = 'TextBox',
    @FieldName              VARCHAR(100),
    @FieldCaption           VARCHAR(100),
    @DataType               VARCHAR(50)    = 'string',
    @DefaultValue           VARCHAR(250)   = NULL,
    @DisplayOrder           INT            = 1,
    @ColumnWidth            INT            = 4,
    @IsVisible              BIT            = 1,
    @IsEditable             BIT            = 1,
    @IsSortable             BIT            = 1,
    @IsFilterable           BIT            = 1,
    @IsMandatory            BIT            = 0,
    @MandatoryMessage       VARCHAR(250)   = NULL,
    @IsActive               BIT            = 1
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@ControlSettingMasterId, 0) > 0
    BEGIN
        UPDATE dbo.ControlSettingMaster
        SET FormId           = @FormId,
            PageName         = @PageName,
            TabName          = @TabName,
            SectionName      = @SectionName,
            ControlName      = @ControlName,
            ControlType      = @ControlType,
            FieldName        = @FieldName,
            FieldCaption     = @FieldCaption,
            DataType         = @DataType,
            DefaultValue     = @DefaultValue,
            DisplayOrder     = @DisplayOrder,
            ColumnWidth      = @ColumnWidth,
            IsVisible        = @IsVisible,
            IsEditable       = @IsEditable,
            IsSortable       = @IsSortable,
            IsFilterable     = @IsFilterable,
            IsMandatory      = @IsMandatory,
            MandatoryMessage = @MandatoryMessage,
            IsActive         = @IsActive,
            UpdatedDateTime  = GETDATE()
        WHERE ControlSettingMasterId = @ControlSettingMasterId;
    END
    ELSE
    BEGIN
        INSERT INTO dbo.ControlSettingMaster (
            FormId, PageName, TabName, SectionName, ControlName, ControlType,
            FieldName, FieldCaption, DataType, DefaultValue, DisplayOrder, ColumnWidth,
            IsVisible, IsEditable, IsSortable, IsFilterable, IsMandatory, MandatoryMessage,
            IsActive, IsDeleted, CreatedByUserMasterId, CreatedDateTime
        )
        VALUES (
            @FormId, @PageName, @TabName, @SectionName, @ControlName, @ControlType,
            @FieldName, @FieldCaption, @DataType, @DefaultValue, @DisplayOrder, @ColumnWidth,
            @IsVisible, @IsEditable, @IsSortable, @IsFilterable, @IsMandatory, @MandatoryMessage,
            @IsActive, 0, 1, GETDATE()
        );
        SET @ControlSettingMasterId = SCOPE_IDENTITY();
    END

    SELECT @ControlSettingMasterId AS ControlSettingMasterId;
END
GO
