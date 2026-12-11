SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF OBJECT_ID('dbo.ControlSettingClient', 'U') IS NOT NULL
BEGIN
    IF COL_LENGTH('dbo.ControlSettingClient', 'LookupOptions') IS NULL
        ALTER TABLE dbo.ControlSettingClient ADD LookupOptions NVARCHAR(MAX) NULL;
    IF COL_LENGTH('dbo.ControlSettingClient', 'MandatoryCondition') IS NULL
        ALTER TABLE dbo.ControlSettingClient ADD MandatoryCondition VARCHAR(1000) NULL;
END
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spControlSettingMaster_Get')
BEGIN
	DROP PROCEDURE [dbo].[spControlSettingMaster_Get]
END
GO

CREATE PROCEDURE [dbo].[spControlSettingMaster_Get]
    @FormId     NUMERIC(18, 0),
    @UserId     NUMERIC(18, 0) = 0,
    @PageName   VARCHAR(100)   = '',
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
        C.MaxLength,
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
