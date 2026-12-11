IF OBJECT_ID('dbo.spDashboardSettingGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDashboardSettingGet];
GO

CREATE PROCEDURE spDashboardSettingGet
(
	@pUserId VARCHAR(1000) = '',
	@pParameterString VARCHAR(4000) = '',
	@pFilter VARCHAR(8000) = '',
	@pFormId NUMERIC(18, 0) = 0,
	@pFilterParameterString VARCHAR(4000) = ''
	
)
AS
BEGIN
		
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

		SELECT 
		 DashboardSettingId
		,FormIds	
		,SPName
		,TitleName
		,DrillDown
		,DrillDownSPName
		,IsURL
		,URLs
		,URLIconPath
		,IsWidget
		,ChartType
		,IsActive		
		,'' AS Label1
		,'' AS Label2
		,'' AS Label3
		,'' AS Value1
		,'' AS Value2
		,'' AS Value3
		, 0 AS Result
        ,SingleChartLine
		,HeaderTitleName
		FROM DashboardSetting
		WHERE FormIds like '%' + Convert(varchar(21), @pFormId) + '%'
		AND IsActive = 1
	  ORDER BY SingleChartLine, DashboardSettingId
	  --CreateDateTime, DashboardSettingId ,SingleChartLine

END
GO
