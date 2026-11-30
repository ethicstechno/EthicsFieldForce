SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardComponentFilterGet')
BEGIN
	DROP PROCEDURE ECSP_DashboardComponentFilterGet
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardComponentFilterGet]
(
    @dashboardComponentId BIGINT = 0
)
AS
BEGIN
	SET NOCOUNT ON;

	IF @dashboardComponentId > 0
	BEGIN
		SELECT 
			DCF.[DashboardComponentFilterId],
			MAP.[DashboardComponentFilterMappingId],
			MAP.[DashboardComponentId],
			DCF.[ControlName],
			DCF.[ControlType],
			DCF.[FieldName],
			DCF.[FieldCaption],
			DCF.[DataType],
			DCF.[LookupSource],
			DCF.[LookupCode],
			DCF.[LookupQuery],
			DCF.[DefaultValue],
			DCF.[DefaultQuery],
			DCF.[SearchCriteria],
			MAP.[DisplayOrder],
			MAP.[IsMandatory],
			MAP.[IsActive],
			MAP.[IsDeleted]
		FROM [dbo].[DashboardComponentFilterMapping] MAP WITH(NOLOCK)
		INNER JOIN [dbo].[DashboardComponentFilter] DCF WITH(NOLOCK)
			ON DCF.[DashboardComponentFilterId] = MAP.[DashboardComponentFilterId]
		WHERE MAP.[DashboardComponentId] = @dashboardComponentId
		  AND MAP.[IsDeleted] = 0
		ORDER BY MAP.[DisplayOrder] ASC, DCF.[DashboardComponentFilterId] ASC;
	END
	ELSE
	BEGIN
		-- Return master pool of all active filters
		SELECT 
			DCF.[DashboardComponentFilterId],
			0 AS [DashboardComponentId],
			DCF.[ControlName],
			DCF.[ControlType],
			DCF.[FieldName],
			DCF.[FieldCaption],
			DCF.[DataType],
			DCF.[LookupSource],
			DCF.[LookupCode],
			DCF.[LookupQuery],
			DCF.[DefaultValue],
			DCF.[DefaultQuery],
			DCF.[SearchCriteria],
			DCF.[DisplayOrder],
			DCF.[IsActive],
			DCF.[IsDeleted]
		FROM [dbo].[DashboardComponentFilter] DCF WITH(NOLOCK)
		WHERE DCF.[IsDeleted] = 0
		ORDER BY DCF.[FieldCaption] ASC, DCF.[ControlName] ASC;
	END
END
GO
