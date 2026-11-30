SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardComponentFilterDelete')
BEGIN
	DROP PROCEDURE ECSP_DashboardComponentFilterDelete
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardComponentFilterDelete]
(
    @dashboardComponentFilterId BIGINT = 0,
    @dashboardComponentId       BIGINT = 0,
    @userMasterId              BIGINT = NULL,
    @deletedDeviceId           VARCHAR(50) = NULL,
    @returnValue               INT OUTPUT
)
AS
BEGIN
	SET NOCOUNT ON;

	-- Unbind ONLY the specific component-filter mapping record when @dashboardComponentId > 0
	IF @dashboardComponentId > 0 AND @dashboardComponentFilterId > 0
	BEGIN
		UPDATE [dbo].[DashboardComponentFilterMapping]
		SET 
			[IsDeleted] = 1,
			[UpdatedByUserMasterId] = @userMasterId,
			[UpdatedDateTime] = GETDATE()
		WHERE [DashboardComponentId] = @dashboardComponentId
		  AND ([DashboardComponentFilterId] = @dashboardComponentFilterId OR [DashboardComponentFilterMappingId] = @dashboardComponentFilterId);
	END
	-- Delete master filter definition ONLY when @dashboardComponentId = 0
	ELSE IF @dashboardComponentId = 0 AND @dashboardComponentFilterId > 0
	BEGIN
		UPDATE [dbo].[DashboardComponentFilterMapping]
		SET 
			[IsDeleted] = 1,
			[UpdatedByUserMasterId] = @userMasterId,
			[UpdatedDateTime] = GETDATE()
		WHERE [DashboardComponentFilterId] = @dashboardComponentFilterId;

		UPDATE [dbo].[DashboardComponentFilter]
		SET 
			[IsDeleted] = 1,
			[DeletedByUserMasterId] = @userMasterId,
			[DeletedDateTime] = GETDATE(),
			[DeletedDeviceId] = @deletedDeviceId
		WHERE [DashboardComponentFilterId] = @dashboardComponentFilterId;
	END

	SET @returnValue = 1;
	SELECT 1 AS [Success];
END
GO
