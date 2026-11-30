SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardComponentList')
BEGIN
	DROP PROCEDURE ECSP_DashboardComponentList
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardComponentList]
(
    @searchString     VARCHAR(MAX) = '',
    @pageIndex        INT = 1,
    @pageSize         INT = 10,
    @formId           INT = 0,
    @userMasterId     INT = 0,
    @userRoleId       INT = 0,
    @sortBy           VARCHAR(50) = '',
    @sortDirection    VARCHAR(10) = 'ASC',
    @filterCriteria   VARCHAR(MAX) = '',
    @otherCriteria    VARCHAR(MAX) = ''
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
 
    -- --------------------------------------------------------------------------
    -- 0. AUTOMATIC DATE RANGE FILTER HANDLING FROM @filterCriteria JSON
    -- --------------------------------------------------------------------------
    EXEC dbo.ECSP_ApplyDateRangeFilter
        @filterCriteria    = @filterCriteria,
        @otherCriteria     = @otherCriteria,
        @dateColumnExpr    = 'DM.CreatedDateTime',
        @filterCriteriaOut = @filterCriteria OUTPUT,
        @otherCriteriaOut  = @otherCriteria  OUTPUT;
 
    ------------------------------------------------------------
    -- 1. COMMON QUERY BUILDER
    ------------------------------------------------------------
    DECLARE
        @searchCondition NVARCHAR(MAX),
        @filterWhere     NVARCHAR(MAX),
        @orderBy         NVARCHAR(MAX),
        @paging          NVARCHAR(MAX),
        @filterWhitelist NVARCHAR(MAX),
        @sortWhitelist   NVARCHAR(MAX);
 
    ------------------------------------------------------------
    -- COLUMN OVERRIDE (JOIN COLUMNS)
    ------------------------------------------------------------
    DECLARE @colOverride NVARCHAR(MAX) = N'[
        {"fieldName":"ComponentTypeId","tableAlias":"CMT","searchExpr":"CMT.ComponentTypeName"},
        {"fieldName":"ComponentTypeName","tableAlias":"CMT","searchExpr":"CMT.ComponentTypeName"},
        {"fieldName":"PlacementRowIndex","tableAlias":"DC"},
        {"fieldName":"PlacementColumnIndex","tableAlias":"DC"},
        {"fieldName":"DisplayOrder","tableAlias":"DC"},
        {"fieldName":"Width","tableAlias":"DC"},
        {"fieldName":"Height","tableAlias":"DC"}
    ]';
 
    EXEC dbo.ECSP_BuildListQueryParts
        @formId                  = @formId,
        @userMasterId            = @userMasterId,
        @pageName                = 'LIST',
        @headerTableAlias        = 'DM',
        @udfTableAlias           = NULL,
        @columnAliasOverrideJson = @colOverride,
        @searchString            = @searchString,
        @pageIndex               = @pageIndex,
        @pageSize                = @pageSize,
        @sortBy                  = @sortBy,
        @sortDirection           = @sortDirection,
        @filterCriteria          = @filterCriteria,
        @defaultSortCol          = 'DM.DashboardComponentId',
        @udfFieldList            = NULL,
        @searchCondition         = @searchCondition OUTPUT,
        @filterWhere             = @filterWhere     OUTPUT,
        @orderBy                 = @orderBy         OUTPUT,
        @paging                  = @paging          OUTPUT,
        @filterWhitelist         = @filterWhitelist OUTPUT,
        @sortWhitelist           = @sortWhitelist   OUTPUT;
 
    ------------------------------------------------------------
    -- FALLBACK SEARCH CONDITION IF CONTROLSETTING NOT CONFIGURED
    ------------------------------------------------------------
    IF @searchString IS NOT NULL AND LTRIM(RTRIM(@searchString)) <> '' AND (ISNULL(@searchCondition, '') = '')
    BEGIN
        SET @searchCondition = N' AND (DM.ComponentTitle LIKE ''%'' + @searchString + ''%'' OR CMT.ComponentTypeName LIKE ''%'' + @searchString + ''%'')';
    END
 
    -- Role-based access condition
    DECLARE @RoleAccessCondition NVARCHAR(MAX) = ISNULL(dbo.ECFN_GetRoleAccessCondition(ISNULL(@userRoleId, 0), 101, 'DM.DashboardComponentId'), N'');

    ------------------------------------------------------------
    -- 3. WHERE CLAUSE
    ------------------------------------------------------------
    DECLARE @where NVARCHAR(MAX) =
        N' WHERE DM.IsDeleted = 0 and (@formId IS NULL OR @formId = 0 or @formId=181 OR Isnull(DC.FormId,0) = @formId)'
        + ISNULL(@searchCondition, '')
        + ISNULL(@filterWhere, '')
        + @RoleAccessCondition;
 
    ------------------------------------------------------------
    -- 4. PARAMS
    ------------------------------------------------------------
    DECLARE @params NVARCHAR(MAX) = N'@searchString VARCHAR(MAX), @formId INT';
 
    ------------------------------------------------------------
    -- 5. COUNT QUERY
    ------------------------------------------------------------
    DECLARE @countSql NVARCHAR(MAX) =
        N'SELECT COUNT(1) AS TotalCount
          FROM DashboardComponent DM
          LEFT JOIN ComponentType CMT
            ON CMT.ComponentTypeId = DM.ComponentTypeId
          LEFT JOIN DashboardConfiguration DC
            ON DC.DashboardComponentId = DM.DashboardComponentId
           AND DC.IsDeleted = 0'
        + @where;
 
    EXEC sp_executesql @countSql, @params, @searchString, @formId;
 
    ------------------------------------------------------------
    -- 6. DATA QUERY
    ------------------------------------------------------------
    DECLARE @dataSql NVARCHAR(MAX) =
        N'SELECT
            DM.DashboardComponentId,
            DM.ComponentTitle,
            DM.ComponentTypeId,
            CMT.ComponentTypeName,
            DM.ResultStoreProcedure,
            DM.DrilldownStoreProcedure,
            DM.ResultAPIURL,
            DM.ChartSettingsJson,
            DM.RefreshIntervalSecond,
            DM.IsFilterEnabled,
            DM.IsFullscreenEnabled,
            DM.IsExcelExportEnabled,
            DM.IsPdfExportEnabled,
            DM.SourceFormId,
            DM.IsActive,
            DC.FormId AS MappedFormId,
            DC.DashboardConfigurationId,
            DC.PlacementRowIndex,
            DC.PlacementColumnIndex,
            DC.DisplayOrder,
            DC.Width,
            DC.Height
          FROM DashboardComponent DM
          INNER JOIN ComponentType CMT
            ON CMT.ComponentTypeId = DM.ComponentTypeId
          LEFT JOIN DashboardConfiguration DC
            ON DC.DashboardComponentId = DM.DashboardComponentId 
           AND DC.IsDeleted = 0 AND DM.IsActive = 1 AND DC.FormId = @formId' 
        + @where
        + @orderBy
        + @paging;
 
    EXEC sp_executesql @dataSql, @params, @searchString, @formId;
 
    SET NOCOUNT OFF;
END