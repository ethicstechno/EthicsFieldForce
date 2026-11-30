SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardComponentGet')
BEGIN
	DROP PROCEDURE ECSP_DashboardComponentGet
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardComponentGet]
(
    @dashboardComponentId BIGINT = 0,
    @formId BIGINT = 0
)
AS
BEGIN
	SET NOCOUNT ON;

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
		DC.[CreatedByUserMasterId],
		DC.[CreatedDateTime],
		DC.[CreatedDeviceId],
		DC.[CreatedAppVersion],
		DC.[UpdatedByUserMasterId],
		DC.[UpdatedDateTime],
		DC.[UpdatedDeviceId],
		DC.[UpdatedAppVersion],
		DC.[DeletedByUserMasterId],
		DC.[DeletedDateTime],
		DC.[DeletedDeviceId],
		DC.[HistoryId],
		DC.[ChartType],
		(
			SELECT 
				CFG.[DashboardConfigurationId],
				CFG.[FormId],
				CFG.[PlacementRowIndex],
				CFG.[PlacementColumnIndex],
				CFG.[DisplayOrder],
				CFG.[Width],
				CFG.[Height]
			FROM [dbo].[DashboardConfiguration] CFG WITH(NOLOCK)
			WHERE CFG.[DashboardComponentId] = DC.[DashboardComponentId]
			  AND CFG.[IsDeleted] = 0
			FOR JSON PATH
		) AS [MappingListJson]
	FROM [dbo].[DashboardComponent] DC WITH(NOLOCK)
	WHERE DC.[DashboardComponentId] = @dashboardComponentId
	  AND DC.[IsDeleted] = 0;
END
GO
