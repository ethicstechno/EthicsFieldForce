SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spControlSettingClient_InsertUpdate')
BEGIN
	DROP PROCEDURE [dbo].[spControlSettingClient_InsertUpdate]
END
GO

CREATE PROCEDURE [dbo].[spControlSettingClient_InsertUpdate]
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
    @MaxLength INT = NULL,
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
            MaxLength = @MaxLength,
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
            FieldName, FieldCaption, DataType, TableName, Formula, LookupSource, LookupOptions, DefaultValue, MaxLength,
            DisplayOrder, ColumnWidth, IsVisible, IsEditable, IsSortable, IsFilterable, IsMandatory,
            MandatoryCondition, MandatoryMessage, IsUserDefinedField, IsActive, IsDeleted,
            CreatedByUserMasterId, CreatedDateTime
        )
        VALUES
        (
            @ControlSettingMasterId, @FormId, @PageName, @TabName, @SectionName, @ControlName, @ControlType,
            @FinalFieldName, @FieldCaption, @DataType, @TableName, @Formula, @LookupSource, @LookupOptions, @DefaultValue, @MaxLength,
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
            WHEN LOWER(@ControlType) IN ('date', 'datepicker', 'datetime', 'datetimepicker') THEN 'DATETIME NULL'
            WHEN LOWER(@ControlType) IN ('dropdown', 'select') AND NULLIF(@LookupOptions, '') IS NOT NULL THEN 'NUMERIC(18,0) NULL'
            WHEN @MaxLength > 0 AND @MaxLength <= 4000 THEN 'NVARCHAR(' + CAST(@MaxLength AS VARCHAR(10)) + ') NULL'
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

    SELECT @ControlSettingClientId AS ControlSettingClientId, @FinalFieldName AS FieldName;
END
GO
