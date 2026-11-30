SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardComponentInsertUpdate')
BEGIN
	DROP PROCEDURE ECSP_DashboardComponentInsertUpdate
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardComponentInsertUpdate]
(
    @dashboardComponentId   BIGINT          = 0,
    @componentTitle         VARCHAR(100)    = NULL,
    @componentTypeId        SMALLINT        = NULL,
    @chartType              NVARCHAR(20)    = NULL,
    @DrilldownStoreProcedure VARCHAR(200)    = NULL,
    @resultStoreProcedure   VARCHAR(200)    = NULL,
    @resultAPIURL           VARCHAR(200)    = NULL,
    @chartSettingsJson      NVARCHAR(MAX)   = NULL,
    @refreshIntervalSecond  INT             = NULL,
    @isFilterEnabled        BIT             = 0,
    @isFullscreenEnabled    BIT             = 0,
    @isExcelExportEnabled   BIT             = 0,
    @isPdfExportEnabled     BIT             = 0,
    @sourceFormId           NUMERIC(18,0)   = NULL,
    @placementRowIndex      INT             = NULL,
    @placementColumnIndex   INT             = NULL,
    @displayOrder           INT             = NULL,
    @width                  INT             = NULL,
    @height                 INT             = NULL,
    @mappingJson            NVARCHAR(MAX)   = NULL,
    @isActive               BIT             = 1,
    @isDeleted              BIT             = 0,
    @createdByUserMasterId  NUMERIC(18,0)   = NULL,
    @createdDateTime        DATETIME        = NULL,    
    @createdDeviceId        VARCHAR(50)     = NULL,   
    @createdAppVersion      VARCHAR(15)     = NULL,  
    @updatedByUserMasterId  NUMERIC(18,0)   = NULL,
    @updatedDateTime        DATETIME        = NULL,    
    @updatedDeviceId        VARCHAR(50)     = NULL,
    @updatedAppVersion      VARCHAR(15)     = NULL,
    @deletedByUserMasterId  NUMERIC(18,0)   = NULL,
    @deletedDateTime        DATETIME        = NULL,
    @deletedDeviceId        VARCHAR(50)     = NULL,
    @entryVersion           VARCHAR(15)     = NULL,     
    @entryUserMasterId      NUMERIC(18,0)   = 0,
    @clientId               BIGINT          = 0,      
    @returnValue            NUMERIC(18,2)   OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @dashboardComponentHistoryId BIGINT;

    BEGIN TRY
        BEGIN TRANSACTION;

        IF NOT EXISTS (SELECT 1 FROM DashboardComponent WITH(NOLOCK) WHERE DashboardComponentId = @dashboardComponentId)
        BEGIN
            INSERT INTO DashboardComponent
            (
                ComponentTitle,
                ComponentTypeId,
                ChartType,
                ResultStoreProcedure,
                DrilldownStoreProcedure,
                ResultAPIURL,
                ChartSettingsJson,
                RefreshIntervalSecond,
                IsFilterEnabled,
                IsFullscreenEnabled,
                IsExcelExportEnabled,
                IsPdfExportEnabled,
                ClientId,               
                SourceFormId,
                IsActive,
                IsDeleted,
                CreatedByUserMasterId,
                CreatedDateTime,
                CreatedDeviceId,
                CreatedAppVersion
            )
            VALUES
            (
                @componentTitle,
                @componentTypeId,
                @chartType,
                @resultStoreProcedure,
                @DrilldownStoreProcedure,
                @resultAPIURL,
                @chartSettingsJson,
                @refreshIntervalSecond,
                @isFilterEnabled,
                @isFullscreenEnabled,
                @isExcelExportEnabled,
                @isPdfExportEnabled,
                @clientId,              
                @sourceFormId,
                @isActive,
                @isDeleted,
                @entryUserMasterId,
                GETDATE(),
                @createdDeviceId,
                @createdAppVersion
            );

            SET @returnValue = SCOPE_IDENTITY();
        END
        ELSE
        BEGIN
            INSERT INTO DashboardComponentHistory
            (
                ActionByUserMasterId,
                ActionDateTime,
                ActionType,
                ActionReason,
                DashboardComponentId,
                ComponentTitle,
                ComponentTypeId,
                ChartType,
                ResultStoreProcedure,
                DrilldownStoreProcedure,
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
                @entryUserMasterId,
                GETDATE(),
                'Update',
                '',
                DashboardComponentId,
                ComponentTitle,
                ComponentTypeId,
                ChartType,
                ResultStoreProcedure,
                DrilldownStoreProcedure,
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
                ComponentTitle          = @componentTitle,
                ComponentTypeId         = @componentTypeId,
                ChartType               = @chartType,
                DrilldownStoreProcedure =@DrilldownStoreProcedure,
                ResultStoreProcedure    = @resultStoreProcedure,
                ResultAPIURL            = @resultAPIURL,
                ChartSettingsJson       = @chartSettingsJson,
                RefreshIntervalSecond   = @refreshIntervalSecond,
                IsFilterEnabled         = @isFilterEnabled,
                IsFullscreenEnabled     = @isFullscreenEnabled,
                IsExcelExportEnabled    = @isExcelExportEnabled,
                IsPdfExportEnabled      = @isPdfExportEnabled,
                IsActive                = @isActive,
                IsDeleted               = @isDeleted,
                SourceFormId            = @sourceFormId,
                UpdatedByUserMasterId   = @entryUserMasterId,
                UpdatedDateTime         = GETDATE(),
                UpdatedDeviceId         = @updatedDeviceId,
                UpdatedAppVersion       = @updatedAppVersion,
                HistoryId               = @dashboardComponentHistoryId    
            WHERE DashboardComponentId = @dashboardComponentId;

            SET @returnValue = @dashboardComponentId;
        END

        DECLARE @targetCompId BIGINT = ISNULL(@dashboardComponentId, 0);
        IF @targetCompId <= 0 SET @targetCompId = CAST(@returnValue AS BIGINT);

        ------------------------------------------------------------
        -- MULTI-PAGE LAYOUT MAPPING UPSERT VIA JSON
        ------------------------------------------------------------
        IF @mappingJson IS NOT NULL AND @mappingJson <> '' AND ISJSON(@mappingJson) > 0
        BEGIN
            -- Mark configurations not present in JSON as deleted
            UPDATE DashboardConfiguration
            SET IsDeleted = 1,
                UpdatedByUserMasterId = @entryUserMasterId,
                UpdatedDateTime = GETDATE()
            WHERE DashboardComponentId = @targetCompId
              AND FormId NOT IN (
                  SELECT CAST(JSON_VALUE(value, '$.formId') AS BIGINT)
                  FROM OPENJSON(@mappingJson)
                  WHERE JSON_VALUE(value, '$.formId') IS NOT NULL
              );

            MERGE INTO DashboardConfiguration AS target
            USING (
                SELECT 
                    CAST(JSON_VALUE(value, '$.formId') AS BIGINT) AS FormId,
                    CAST(ISNULL(JSON_VALUE(value, '$.placementRowIndex'), 0) AS INT) AS PlacementRowIndex,
                    CAST(ISNULL(JSON_VALUE(value, '$.placementColumnIndex'), 0) AS INT) AS PlacementColumnIndex,
                    CAST(ISNULL(JSON_VALUE(value, '$.displayOrder'), 1) AS INT) AS DisplayOrder,
                    CAST(ISNULL(JSON_VALUE(value, '$.width'), 4) AS INT) AS Width,
                    CAST(ISNULL(JSON_VALUE(value, '$.height'), 250) AS INT) AS Height
                FROM OPENJSON(@mappingJson)
                WHERE JSON_VALUE(value, '$.formId') IS NOT NULL
            ) AS src
            ON (target.DashboardComponentId = @targetCompId AND target.FormId = src.FormId)
            WHEN MATCHED THEN
                UPDATE SET 
                    target.PlacementRowIndex    = src.PlacementRowIndex,
                    target.PlacementColumnIndex = src.PlacementColumnIndex,
                    target.DisplayOrder         = src.DisplayOrder,
                    target.Width                = src.Width,
                    target.Height               = src.Height,
                    target.IsDeleted            = 0,
                    target.IsActive             = 1,
                    target.UpdatedByUserMasterId = @entryUserMasterId,
                    target.UpdatedDateTime       = GETDATE()
            WHEN NOT MATCHED THEN
                INSERT (FormId, DashboardComponentId, PlacementRowIndex, PlacementColumnIndex, DisplayOrder, Width, Height, SourceFormId, ClientId, IsActive, IsDeleted, CreatedByUserMasterId, CreatedDateTime)
                VALUES (src.FormId, @targetCompId, src.PlacementRowIndex, src.PlacementColumnIndex, src.DisplayOrder, src.Width, src.Height, src.FormId, @clientId, 1, 0, @entryUserMasterId, GETDATE());
        END
        ELSE IF @sourceFormId IS NOT NULL AND @sourceFormId > 0
        BEGIN
            -- Fallback single mapping UPSERT
            IF EXISTS (SELECT 1 FROM DashboardConfiguration WHERE DashboardComponentId = @targetCompId AND FormId = @sourceFormId AND IsDeleted = 0)
            BEGIN
                UPDATE DashboardConfiguration
                SET
                    PlacementRowIndex    = ISNULL(@placementRowIndex, PlacementRowIndex),
                    PlacementColumnIndex = ISNULL(@placementColumnIndex, PlacementColumnIndex),
                    DisplayOrder         = ISNULL(@displayOrder, DisplayOrder),
                    Width                = ISNULL(@width, Width),
                    Height               = ISNULL(@height, Height),
                    UpdatedByUserMasterId = @entryUserMasterId,
                    UpdatedDateTime       = GETDATE()
                WHERE DashboardComponentId = @targetCompId AND FormId = @sourceFormId AND IsDeleted = 0;
            END
            ELSE
            BEGIN
                INSERT INTO DashboardConfiguration
                (
                    FormId,
                    DashboardComponentId,
                    PlacementRowIndex,
                    PlacementColumnIndex,
                    DisplayOrder,
                    Width,
                    Height,
                    SourceFormId,
                    ClientId,
                    IsActive,
                    IsDeleted,
                    CreatedByUserMasterId,
                    CreatedDateTime
                )
                VALUES
                (
                    @sourceFormId,
                    @targetCompId,
                    ISNULL(@placementRowIndex, 0),
                    ISNULL(@placementColumnIndex, 0),
                    ISNULL(@displayOrder, 1),
                    ISNULL(@width, 4),
                    ISNULL(@height, 250),
                    @sourceFormId,
                    @clientId,
                    1,
                    0,
                    @entryUserMasterId,
                    GETDATE()
                );
            END
        END

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SET @returnValue = -1;
        THROW;
    END CATCH;

    SET NOCOUNT OFF;
    SET XACT_ABORT OFF;
END

GO
