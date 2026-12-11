-- ============================================================================
-- FieldForceConnect: 4-Layer ControlSetting & UDF Setup Script
-- Layers: User -> Role -> Client -> Master + Custom UDFs + LookupType/Value
-- ============================================================================

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. ControlSettingClient (Client overrides + Custom UDFs)
IF OBJECT_ID('dbo.ControlSettingClient', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ControlSettingClient](
        [ControlSettingClientId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
        [ControlSettingMasterId] [numeric](18, 0) NULL,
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
        [Formula] [varchar](1000) NULL,
        [LookupSource] [varchar](100) NULL,
        [LookupOptions] [nvarchar](max) NULL,
        [DefaultValue] [varchar](250) NULL,
        [MaxLength] [int] NULL,
        [DisplayOrder] [int] NOT NULL CONSTRAINT [DF_ControlSettingClient_DisplayOrder] DEFAULT ((1)),
        [ColumnWidth] [int] NOT NULL CONSTRAINT [DF_ControlSettingClient_ColumnWidth] DEFAULT ((4)),
        [IsVisible] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsVisible] DEFAULT ((1)),
        [IsEditable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsEditable] DEFAULT ((1)),
        [IsSortable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsSortable] DEFAULT ((1)),
        [IsFilterable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsFilterable] DEFAULT ((1)),
        [IsMandatory] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsMandatory] DEFAULT ((0)),
        [MandatoryCondition] [varchar](1000) NULL,
        [MandatoryMessage] [varchar](250) NULL,
        [IsUserDefinedField] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsUDF] DEFAULT ((0)),
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsActive] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [numeric](18, 0) NOT NULL CONSTRAINT [DF_ControlSettingClient_CreatedBy] DEFAULT ((1)),
        [CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_ControlSettingClient_CreatedDateTime] DEFAULT (GETDATE()),
        [UpdatedByUserMasterId] [numeric](18, 0) NULL,
        [UpdatedDateTime] [datetime] NULL,
        CONSTRAINT [PK_ControlSettingClient] PRIMARY KEY CLUSTERED ([ControlSettingClientId] ASC)
    );

    CREATE INDEX IX_ControlSettingClient_Form_Page
        ON [dbo].[ControlSettingClient] ([FormId], [PageName], [IsUserDefinedField], [IsActive], [IsDeleted]);
END
GO

-- Ensure columns exist if ControlSettingClient was created earlier without them
IF COL_LENGTH('dbo.ControlSettingClient', 'TableName') IS NULL
    ALTER TABLE dbo.ControlSettingClient ADD TableName VARCHAR(200) NULL;
IF COL_LENGTH('dbo.ControlSettingClient', 'Formula') IS NULL
    ALTER TABLE dbo.ControlSettingClient ADD Formula VARCHAR(1000) NULL;
IF COL_LENGTH('dbo.ControlSettingClient', 'LookupSource') IS NULL
    ALTER TABLE dbo.ControlSettingClient ADD LookupSource VARCHAR(100) NULL;
IF COL_LENGTH('dbo.ControlSettingClient', 'LookupOptions') IS NULL
    ALTER TABLE dbo.ControlSettingClient ADD LookupOptions NVARCHAR(MAX) NULL;
IF COL_LENGTH('dbo.ControlSettingClient', 'MaxLength') IS NULL
    ALTER TABLE dbo.ControlSettingClient ADD MaxLength INT NULL;
IF COL_LENGTH('dbo.ControlSettingClient', 'MandatoryCondition') IS NULL
    ALTER TABLE dbo.ControlSettingClient ADD MandatoryCondition VARCHAR(1000) NULL;
IF COL_LENGTH('dbo.ControlSettingClient', 'IsUserDefinedField') IS NULL
    ALTER TABLE dbo.ControlSettingClient ADD IsUserDefinedField BIT NOT NULL CONSTRAINT DF_ControlSettingClient_IsUDF_Mig DEFAULT ((0));
GO

-- 2. ControlSettingRole (Role-level IsVisible / IsEditable overrides)
IF OBJECT_ID('dbo.ControlSettingRole', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ControlSettingRole](
        [ControlSettingRoleId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
        [UserRoleId] [numeric](18, 0) NOT NULL,
        [ControlSettingMasterId] [numeric](18, 0) NULL,
        [ControlSettingClientId] [numeric](18, 0) NULL,
        [IsVisible] [bit] NULL,
        [IsEditable] [bit] NULL,
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_ControlSettingRole_IsActive] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_ControlSettingRole_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [numeric](18, 0) NOT NULL CONSTRAINT [DF_ControlSettingRole_CreatedBy] DEFAULT ((1)),
        [CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_ControlSettingRole_CreatedDateTime] DEFAULT (GETDATE()),
        [UpdatedByUserMasterId] [numeric](18, 0) NULL,
        [UpdatedDateTime] [datetime] NULL,
        CONSTRAINT [PK_ControlSettingRole] PRIMARY KEY CLUSTERED ([ControlSettingRoleId] ASC)
    );
END
GO

-- 3. LookupType & LookupValue (for UDF Dropdown LookupOptions)
IF OBJECT_ID('dbo.LookupType', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[LookupType](
        [LookupTypeId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
        [LookupTypeName] [varchar](150) NOT NULL,
        [IsActive] [bit] NOT NULL DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL DEFAULT ((0)),
        CONSTRAINT [PK_LookupType] PRIMARY KEY CLUSTERED ([LookupTypeId] ASC)
    );
END
GO

IF OBJECT_ID('dbo.LookupValue', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[LookupValue](
        [LookupValueId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
        [LookupTypeId] [numeric](18, 0) NOT NULL,
        [LookupValueName] [varchar](200) NOT NULL,
        [DisplayOrder] [int] NOT NULL DEFAULT ((1)),
        [IsActive] [bit] NOT NULL DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL DEFAULT ((0)),
        CONSTRAINT [PK_LookupValue] PRIMARY KEY CLUSTERED ([LookupValueId] ASC)
    );
END
GO

-- 4. 4-Layer Merged Get SP: User -> Role -> Client -> Master + UDFs
CREATE OR ALTER PROCEDURE [dbo].[spControlSettingMaster_Get]
    @FormId NUMERIC(18, 0),
    @UserId NUMERIC(18, 0) = 0,
    @PageName VARCHAR(100) = '',
    @UserRoleId NUMERIC(18, 0) = 0
AS
BEGIN
    SET NOCOUNT ON;

    -- Part 1: System Fields (User -> Role -> Client -> Master)
    SELECT
        M.ControlSettingMasterId,
        C.ControlSettingClientId,
        R.ControlSettingRoleId,
        M.FormId,
        M.PageName,
        COALESCE(C.TabName, M.TabName) AS TabName,
        COALESCE(C.SectionName, M.SectionName) AS SectionName,
        M.ControlName,
        COALESCE(C.ControlType, M.ControlType) AS ControlType,
        M.FieldName,
        COALESCE(C.FieldCaption, M.FieldCaption) AS FieldCaption,
        M.DataType,
        M.TableName,
        M.TableAlias,
        COALESCE(C.Formula, M.Formula) AS Formula,
        COALESCE(C.LookupSource, M.LookupSource) AS LookupSource,
        M.LookupQuery,
        C.LookupOptions,
        CAST(NULL AS NVARCHAR(MAX)) AS LookupValuesJson,
        M.MaxLength,
        COALESCE(C.DefaultValue, M.DefaultValue) AS DefaultValue,
        M.SearchCriteria,
        M.ValidationExpression,
        M.ValidationType,
        COALESCE(U.DisplayOrder, C.DisplayOrder, M.DisplayOrder) AS DisplayOrder,
        COALESCE(U.ColumnWidth, C.ColumnWidth, M.ColumnWidth) AS ColumnWidth,
        COALESCE(U.IsVisible, R.IsVisible, C.IsVisible, M.IsVisible) AS IsVisible,
        COALESCE(R.IsEditable, C.IsEditable, M.IsEditable) AS IsEditable,
        M.IsSortable,
        M.IsFilterable,
        COALESCE(C.IsMandatory, M.IsMandatory) AS IsMandatory,
        M.IsSearchable,
        M.IsFrozen,
        M.IsKeyField,
        COALESCE(C.MandatoryCondition, M.MandatoryCondition) AS MandatoryCondition,
        COALESCE(C.MandatoryMessage, M.MandatoryMessage) AS MandatoryMessage,
        CAST(0 AS BIT) AS IsUserDefinedField,
        M.RedirectFormId,
        M.IsActive
    FROM dbo.ControlSettingMaster M
    LEFT JOIN dbo.ControlSettingClient C
        ON C.ControlSettingMasterId = M.ControlSettingMasterId
        AND C.IsActive = 1 AND C.IsDeleted = 0
    LEFT JOIN dbo.ControlSettingRole R
        ON R.ControlSettingMasterId = M.ControlSettingMasterId
        AND R.UserRoleId = @UserRoleId
        AND @UserRoleId > 0
        AND R.IsActive = 1 AND R.IsDeleted = 0
    LEFT JOIN dbo.ControlSettingUser U
        ON U.ControlSettingMasterId = M.ControlSettingMasterId
        AND U.UserMasterId = @UserId
        AND @UserId > 0
        AND U.IsActive = 1 AND U.IsDeleted = 0
    WHERE M.FormId = @FormId
      AND (@PageName = '' OR M.PageName = @PageName)
      AND M.IsActive = 1
      AND M.IsDeleted = 0

    UNION ALL

    -- Part 2: Custom UDF Fields from ControlSettingClient
    SELECT
        CAST(0 AS NUMERIC(18, 0)) AS ControlSettingMasterId,
        C.ControlSettingClientId,
        R.ControlSettingRoleId,
        C.FormId,
        C.PageName,
        C.TabName,
        C.SectionName,
        C.ControlName,
        C.ControlType,
        C.FieldName,
        C.FieldCaption,
        C.DataType,
        C.TableName,
        CAST(NULL AS VARCHAR(50)) AS TableAlias,
        C.Formula,
        C.LookupSource,
        CAST(NULL AS VARCHAR(1000)) AS LookupQuery,
        C.LookupOptions,
        CASE
            WHEN NULLIF(C.LookupOptions, '') IS NOT NULL THEN
                (
                    SELECT LTRIM(RTRIM(value)) AS value, LTRIM(RTRIM(value)) AS label
                    FROM STRING_SPLIT(C.LookupOptions, ',')
                    WHERE LTRIM(RTRIM(value)) <> ''
                    FOR JSON PATH
                )
            ELSE CAST(NULL AS NVARCHAR(MAX))
        END AS LookupValuesJson,
        CAST(NULL AS INT) AS MaxLength,
        C.DefaultValue,
        CAST(NULL AS VARCHAR(1000)) AS SearchCriteria,
        CAST(NULL AS VARCHAR(1000)) AS ValidationExpression,
        CAST(NULL AS VARCHAR(50)) AS ValidationType,
        C.DisplayOrder,
        C.ColumnWidth,
        COALESCE(R.IsVisible, C.IsVisible) AS IsVisible,
        COALESCE(R.IsEditable, C.IsEditable) AS IsEditable,
        C.IsSortable,
        C.IsFilterable,
        C.IsMandatory,
        CAST(1 AS BIT) AS IsSearchable,
        CAST(0 AS BIT) AS IsFrozen,
        CAST(0 AS BIT) AS IsKeyField,
        C.MandatoryCondition,
        C.MandatoryMessage,
        CAST(1 AS BIT) AS IsUserDefinedField,
        CAST(NULL AS INT) AS RedirectFormId,
        C.IsActive
    FROM dbo.ControlSettingClient C
    LEFT JOIN dbo.ControlSettingRole R
        ON R.ControlSettingClientId = C.ControlSettingClientId
        AND R.UserRoleId = @UserRoleId
        AND @UserRoleId > 0
        AND R.IsActive = 1 AND R.IsDeleted = 0
    WHERE C.FormId = @FormId
      AND (@PageName = '' OR C.PageName = @PageName)
      AND C.IsUserDefinedField = 1
      AND C.IsActive = 1
      AND C.IsDeleted = 0

    ORDER BY DisplayOrder ASC;
END
GO

-- 5. Client / UDF Insert & Update SP (with ALTER TABLE <TableName>UDF + LookupType/Value)
CREATE OR ALTER PROCEDURE [dbo].[spControlSettingClient_InsertUpdate]
    @ControlSettingClientId NUMERIC(18, 0) = 0,
    @ControlSettingMasterId NUMERIC(18, 0) = NULL,
    @FormId NUMERIC(18, 0),
    @PageName VARCHAR(100) = 'ADD',
    @TabName VARCHAR(100) = NULL,
    @SectionName VARCHAR(100) = 'General Information',
    @ControlName VARCHAR(100) = '',
    @ControlType VARCHAR(50) = 'TextBox',
    @FieldName VARCHAR(100),
    @FieldCaption VARCHAR(100),
    @DataType VARCHAR(50) = 'string',
    @TableName VARCHAR(200) = NULL,
    @Formula VARCHAR(1000) = NULL,
    @LookupSource VARCHAR(100) = NULL,
    @LookupOptions NVARCHAR(MAX) = NULL,
    @DefaultValue VARCHAR(250) = NULL,
    @DisplayOrder INT = 1,
    @ColumnWidth INT = 4,
    @IsVisible BIT = 1,
    @IsEditable BIT = 1,
    @IsMandatory BIT = 0,
    @MandatoryCondition VARCHAR(1000) = NULL,
    @MandatoryMessage VARCHAR(250) = NULL,
    @IsUserDefinedField BIT = 0,
    @UserId NUMERIC(18, 0) = 1
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CleanName VARCHAR(100) = REPLACE(REPLACE(LTRIM(RTRIM(@FieldName)), ' ', ''), '-', '');
    DECLARE @FinalFieldName VARCHAR(100) = @FieldName;

    IF @IsUserDefinedField = 1 AND @CleanName NOT LIKE 'UDF[_]%'
    BEGIN
        IF LOWER(@ControlType) IN ('dropdown', 'multipledropdown', 'select') AND NULLIF(@LookupOptions, '') IS NOT NULL
            SET @FinalFieldName = 'UDF_' + @CleanName + 'LKVId_' + CAST(CAST(@FormId AS BIGINT) AS VARCHAR(20));
        ELSE
            SET @FinalFieldName = 'UDF_' + @CleanName + '_' + CAST(CAST(@FormId AS BIGINT) AS VARCHAR(20));
    END

    IF NULLIF(@ControlName, '') IS NULL
        SET @ControlName = @FinalFieldName;

    IF @ControlSettingClientId > 0
    BEGIN
        UPDATE dbo.ControlSettingClient
        SET ControlSettingMasterId = @ControlSettingMasterId,
            FormId = @FormId,
            PageName = @PageName,
            TabName = @TabName,
            SectionName = @SectionName,
            ControlName = @ControlName,
            ControlType = @ControlType,
            FieldName = @FinalFieldName,
            FieldCaption = @FieldCaption,
            DataType = @DataType,
            TableName = @TableName,
            Formula = @Formula,
            LookupSource = @LookupSource,
            LookupOptions = @LookupOptions,
            DefaultValue = @DefaultValue,
            DisplayOrder = @DisplayOrder,
            ColumnWidth = @ColumnWidth,
            IsVisible = @IsVisible,
            IsEditable = @IsEditable,
            IsMandatory = @IsMandatory,
            MandatoryCondition = @MandatoryCondition,
            MandatoryMessage = @MandatoryMessage,
            IsUserDefinedField = @IsUserDefinedField,
            UpdatedByUserMasterId = @UserId,
            UpdatedDateTime = GETDATE()
        WHERE ControlSettingClientId = @ControlSettingClientId;
    END
    ELSE
    BEGIN
        INSERT INTO dbo.ControlSettingClient
        (
            ControlSettingMasterId, FormId, PageName, TabName, SectionName, ControlName, ControlType,
            FieldName, FieldCaption, DataType, TableName, Formula, LookupSource, LookupOptions, DefaultValue,
            DisplayOrder, ColumnWidth, IsVisible, IsEditable, IsSortable, IsFilterable, IsMandatory,
            MandatoryCondition, MandatoryMessage, IsUserDefinedField, IsActive, IsDeleted,
            CreatedByUserMasterId, CreatedDateTime
        )
        VALUES
        (
            @ControlSettingMasterId, @FormId, @PageName, @TabName, @SectionName, @ControlName, @ControlType,
            @FinalFieldName, @FieldCaption, @DataType, @TableName, @Formula, @LookupSource, @LookupOptions, @DefaultValue,
            @DisplayOrder, @ColumnWidth, @IsVisible, @IsEditable, 1, 1, @IsMandatory,
            @MandatoryCondition, @MandatoryMessage, @IsUserDefinedField, 1, 0,
            @UserId, GETDATE()
        );
        SET @ControlSettingClientId = SCOPE_IDENTITY();
    END

    -- Auto-add column to <TableName>UDF and <TableName>UDFHistory if TableName is provided
    IF @IsUserDefinedField = 1
       AND NULLIF(@TableName, '') IS NOT NULL
       AND LOWER(@ControlType) NOT IN ('section', 'tab', 'button')
    BEGIN
        DECLARE @UdfTable NVARCHAR(256) = QUOTENAME(@TableName + 'UDF');
        DECLARE @UdfHistTable NVARCHAR(256) = QUOTENAME(@TableName + 'UDFHistory');
        DECLARE @ColType NVARCHAR(100) = CASE
            WHEN LOWER(@ControlType) IN ('checkbox', 'boolean', 'switch') THEN 'BIT NULL'
            WHEN LOWER(@ControlType) IN ('number', 'numeric', 'decimal') THEN 'DECIMAL(18,4) NULL'
            WHEN LOWER(@ControlType) IN ('date', 'datetime') THEN 'DATETIME NULL'
            WHEN LOWER(@ControlType) IN ('dropdown', 'select') AND NULLIF(@LookupOptions, '') IS NOT NULL THEN 'NUMERIC(18,0) NULL'
            ELSE 'NVARCHAR(MAX) NULL'
        END;

        IF OBJECT_ID('dbo.' + @TableName + 'UDF', 'U') IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = @TableName + 'UDF' AND COLUMN_NAME = @FinalFieldName)
        BEGIN
            DECLARE @AlterSql1 NVARCHAR(MAX) = N'ALTER TABLE dbo.' + @UdfTable + N' ADD ' + QUOTENAME(@FinalFieldName) + N' ' + @ColType + N';';
            EXEC sp_executesql @AlterSql1;
        END

        IF OBJECT_ID('dbo.' + @TableName + 'UDFHistory', 'U') IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = @TableName + 'UDFHistory' AND COLUMN_NAME = @FinalFieldName)
        BEGIN
            DECLARE @AlterSql2 NVARCHAR(MAX) = N'ALTER TABLE dbo.' + @UdfHistTable + N' ADD ' + QUOTENAME(@FinalFieldName) + N' ' + @ColType + N';';
            EXEC sp_executesql @AlterSql2;
        END
    END

    -- LookupOptions are stored directly on ControlSettingClient.LookupOptions and returned via LookupValuesJson
    SELECT @ControlSettingClientId AS ControlSettingClientId, @FinalFieldName AS FieldName;
END
GO

-- 6. Delete / Bulk Restore Default SPs
CREATE OR ALTER PROCEDURE [dbo].[spControlSettingClient_Delete]
    @ControlSettingClientId NUMERIC(18, 0) = 0,
    @FormId NUMERIC(18, 0) = 0,
    @ControlSettingMasterId NUMERIC(18, 0) = 0,
    @UserId NUMERIC(18, 0) = 1
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@ControlSettingClientId, 0) > 0
    BEGIN
        UPDATE dbo.ControlSettingClient
        SET IsActive = 0, IsDeleted = 1, UpdatedByUserMasterId = @UserId, UpdatedDateTime = GETDATE()
        WHERE ControlSettingClientId = @ControlSettingClientId;
        RETURN;
    END

    -- Bulk Restore Default when @FormId > 0 and @ControlSettingMasterId = 0
    IF ISNULL(@FormId, 0) > 0 AND ISNULL(@ControlSettingMasterId, 0) = 0
    BEGIN
        -- 1. Remove client overrides for system fields (keep active custom UDFs intact)
        UPDATE dbo.ControlSettingClient
        SET IsActive = 0, IsDeleted = 1, UpdatedByUserMasterId = @UserId, UpdatedDateTime = GETDATE()
        WHERE FormId = @FormId
          AND ISNULL(IsUserDefinedField, 0) = 0
          AND IsDeleted = 0;

        -- 2. Remove user overrides for this FormId
        UPDATE U
        SET U.IsActive = 0, U.IsDeleted = 1, U.UpdatedByUserMasterId = @UserId, U.UpdatedDateTime = GETDATE()
        FROM dbo.ControlSettingUser U
        INNER JOIN dbo.ControlSettingMaster M ON M.ControlSettingMasterId = U.ControlSettingMasterId
        WHERE M.FormId = @FormId
          AND U.IsDeleted = 0;

        -- 3. Soft-delete empty UDF Section/Tab containers that have no active UDF fields
        UPDATE C
        SET C.IsActive = 0, C.IsDeleted = 1, C.UpdatedByUserMasterId = @UserId, C.UpdatedDateTime = GETDATE()
        FROM dbo.ControlSettingClient C
        WHERE C.FormId = @FormId
          AND C.IsUserDefinedField = 1
          AND LOWER(ISNULL(C.ControlType, '')) IN ('section', 'sectiongrid', 'tab')
          AND C.IsDeleted = 0
          AND NOT EXISTS (
              SELECT 1
              FROM dbo.ControlSettingClient F
              WHERE F.FormId = @FormId
                AND F.IsUserDefinedField = 1
                AND LOWER(ISNULL(F.ControlType, '')) NOT IN ('section', 'sectiongrid', 'tab')
                AND F.IsActive = 1
                AND F.IsDeleted = 0
                AND (
                    (LOWER(C.ControlType) = 'tab' AND ISNULL(F.TabName, '') = ISNULL(C.FieldName, ''))
                    OR (LOWER(C.ControlType) IN ('section', 'sectiongrid') AND ISNULL(F.SectionName, '') = ISNULL(C.FieldName, ''))
                )
          );
    END
END
GO

CREATE OR ALTER PROCEDURE [dbo].[spControlSettingUser_Delete]
    @ControlSettingUserId NUMERIC(18, 0),
    @UserId NUMERIC(18, 0) = 1
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.ControlSettingUser
    SET IsActive = 0, IsDeleted = 1, UpdatedByUserMasterId = @UserId, UpdatedDateTime = GETDATE()
    WHERE ControlSettingUserId = @ControlSettingUserId;
END
GO

-- 7. Header UDF Insert/Update + History SP
CREATE OR ALTER PROCEDURE [dbo].[spHeaderUDF_InsertUpdate]
    @TableName VARCHAR(200),
    @KeyColumnName VARCHAR(100),
    @KeyId NUMERIC(18, 0),
    @UdfColumns NVARCHAR(MAX),
    @UdfValues NVARCHAR(MAX),
    @UdfUpdateValues NVARCHAR(MAX),
    @UserId NUMERIC(18, 0) = 1
AS
BEGIN
    SET NOCOUNT ON;

    IF NULLIF(@TableName, '') IS NULL OR NULLIF(@UdfColumns, '') IS NULL
        RETURN;

    DECLARE @UdfTable NVARCHAR(256) = QUOTENAME(@TableName + 'UDF');
    DECLARE @UdfHistTable NVARCHAR(256) = QUOTENAME(@TableName + 'UDFHistory');
    DECLARE @Sql NVARCHAR(MAX);

    IF OBJECT_ID('dbo.' + @TableName + 'UDF', 'U') IS NULL
        RETURN;

    -- Save audit history if row exists
    IF OBJECT_ID('dbo.' + @TableName + 'UDFHistory', 'U') IS NOT NULL
    BEGIN
        SET @Sql = N'INSERT INTO dbo.' + @UdfHistTable + N' SELECT * FROM dbo.' + @UdfTable + N' WHERE ' + QUOTENAME(@KeyColumnName) + N' = @KeyId;';
        EXEC sp_executesql @Sql, N'@KeyId NUMERIC(18,0)', @KeyId = @KeyId;
    END

    SET @Sql = N'
    IF EXISTS (SELECT 1 FROM dbo.' + @UdfTable + N' WHERE ' + QUOTENAME(@KeyColumnName) + N' = @KeyId)
    BEGIN
        UPDATE dbo.' + @UdfTable + N' SET ' + @UdfUpdateValues + N' WHERE ' + QUOTENAME(@KeyColumnName) + N' = @KeyId;
    END
    ELSE
    BEGIN
        INSERT INTO dbo.' + @UdfTable + N' (' + QUOTENAME(@KeyColumnName) + N', ' + @UdfColumns + N')
        VALUES (@KeyId, ' + @UdfValues + N');
    END';

    EXEC sp_executesql @Sql, N'@KeyId NUMERIC(18,0)', @KeyId = @KeyId;
END
GO
