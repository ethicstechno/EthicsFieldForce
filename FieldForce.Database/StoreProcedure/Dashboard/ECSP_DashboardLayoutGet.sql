SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardLayoutGet')
BEGIN
	DROP PROCEDURE ECSP_DashboardLayoutGet
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardLayoutGet]
(
    @dashboardComponentId BIGINT = 0,
    @formId BIGINT = 101,
    @userMasterId BIGINT = 0,
    @userRoleId BIGINT = 0
)
AS
BEGIN
	SET NOCOUNT ON;

	-- Return count in first resultset
	SELECT COUNT(1) AS TotalCount
	FROM [dbo].[DashboardComponent] DC WITH(NOLOCK)
	LEFT JOIN [dbo].[DashboardConfiguration] CFG WITH(NOLOCK)
		ON CFG.[DashboardComponentId] = DC.[DashboardComponentId]
	WHERE DC.[IsDeleted] = 0
	  AND DC.[IsActive] = 1
	  AND (CFG.[DashboardConfigurationId] IS NULL OR (CFG.[IsDeleted] = 0 AND CFG.[IsActive] = 1))
	  AND (@dashboardComponentId > 0 OR @formId = 0 OR CFG.[FormId] = @formId)
	  AND (@dashboardComponentId = 0 OR DC.[DashboardComponentId] = @dashboardComponentId);

	-- Return mapped components in second resultset
	SELECT 
		DC.[DashboardComponentId],
		DC.[ComponentTitle],
		DC.[ComponentTypeId],
		DC.[ResultStoreProcedure],
		DC.[DrilldownStoreProcedure],
		DC.[ResultAPIURL],
		DC.[ChartSettingsJson],
		DC.[RefreshIntervalSecond],
		DC.[IsFilterEnabled],
		DC.[IsFullscreenEnabled],
		DC.[IsExcelExportEnabled],
		DC.[IsPdfExportEnabled],
		DC.[SourceFormId],
		DC.[ClientId],
		DC.[IsActive],
		DC.[IsDeleted],
		DC.[ChartType],
		CFG.[DashboardConfigurationId],
		CFG.[FormId],
		CFG.[PlacementRowIndex],
		CFG.[PlacementColumnIndex],
		CFG.[DisplayOrder],
		CFG.[Width],
		CFG.[Height]
	FROM [dbo].[DashboardComponent] DC WITH(NOLOCK)
	LEFT JOIN [dbo].[DashboardConfiguration] CFG WITH(NOLOCK)
		ON CFG.[DashboardComponentId] = DC.[DashboardComponentId]
	WHERE DC.[IsDeleted] = 0
	  AND DC.[IsActive] = 1
	  AND (CFG.[DashboardConfigurationId] IS NULL OR (CFG.[IsDeleted] = 0 AND CFG.[IsActive] = 1))
	  AND (@dashboardComponentId > 0 OR @formId = 0 OR CFG.[FormId] = @formId)
	  AND (@dashboardComponentId = 0 OR DC.[DashboardComponentId] = @dashboardComponentId)
	ORDER BY CFG.[PlacementRowIndex] ASC, CFG.[DisplayOrder] ASC;
END
GO
