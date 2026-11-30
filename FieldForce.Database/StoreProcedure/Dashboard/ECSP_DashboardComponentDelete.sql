SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardComponentDelete')
BEGIN
	DROP PROCEDURE ECSP_DashboardComponentDelete
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardComponentDelete]
(
    @dashboardComponentId   NUMERIC(18,0),
    @userMasterId           NUMERIC(18,0),
    @formId                 NUMERIC(18,0),
    @deletedDeviceId        VARCHAR(50),
    @returnValue            INT OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
    BEGIN TRY
        BEGIN TRANSACTION;

        IF EXISTS (SELECT 1 FROM DashboardComponent WHERE DashboardComponentId = @dashboardComponentId AND IsDeleted = 0)
        BEGIN
            DECLARE @dashboardComponentHistoryId BIGINT;

            INSERT INTO DashboardComponentHistory
            (
                ActionByUserMasterId,
                ActionDateTime,
                ActionType,
                ActionReason,
                DashboardComponentId,
                ComponentTitle,
                ComponentTypeId,
                ResultStoreProcedure,
                ResultAPIURL,
                ChartSettingsJson,
                RefreshIntervalSecond,
                IsFilterEnabled,
                IsFullscreenEnabled,
                IsExcelExportEnabled,
                IsPdfExportEnabled,
                SourceFormId,
                IsActive,
                IsDeleted,
                CreatedByUserMasterId,
                CreatedDateTime,
                CreatedDeviceId,
                CreatedAppVersion,
                UpdatedByUserMasterId,
                UpdatedDateTime,
                UpdatedDeviceId,
                UpdatedAppVersion,
                DeletedByUserMasterId,
                DeletedDateTime,
                DeletedDeviceId,
				HistoryId
            )
            SELECT
                @userMasterId,
                GETDATE(),
                'Delete',
                '',
                DashboardComponentId,
                ComponentTitle,
                ComponentTypeId,
                ResultStoreProcedure,
                ResultAPIURL,
                ChartSettingsJson,
                RefreshIntervalSecond,
                IsFilterEnabled,
                IsFullscreenEnabled,
                IsExcelExportEnabled,
                IsPdfExportEnabled,
                SourceFormId,
                IsActive,
                IsDeleted,
                CreatedByUserMasterId,
                CreatedDateTime,
                CreatedDeviceId,
                CreatedAppVersion,
                UpdatedByUserMasterId,
                UpdatedDateTime,
                UpdatedDeviceId,
                UpdatedAppVersion,
                DeletedByUserMasterId,
                DeletedDateTime,
                DeletedDeviceId,
				HistoryId
            FROM DashboardComponent
            WHERE DashboardComponentId = @dashboardComponentId;

            SET @dashboardComponentHistoryId = SCOPE_IDENTITY();

            UPDATE DashboardComponent
            SET
                IsActive                = 0,
                IsDeleted               = 1,
                DeletedByUserMasterId   = @userMasterId,
                DeletedDateTime         = GETDATE(),
                DeletedDeviceId         = @deletedDeviceId,
                HistoryId               = @dashboardComponentHistoryId  
            WHERE DashboardComponentId = @dashboardComponentId;
        END

        COMMIT TRANSACTION;
        SET @returnValue = 1;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SET @returnValue = -1;
        THROW;
    END CATCH;

    SET XACT_ABORT OFF;
    SET NOCOUNT OFF;
END
GO
