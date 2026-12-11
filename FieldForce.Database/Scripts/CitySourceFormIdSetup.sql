-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for City
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblCityMaster if missing
IF COL_LENGTH('dbo.tblCityMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblCityMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblCityMaster_SourceFormId] DEFAULT ((16));
END
GO

-- 2. Update spCityMaster_ListAll
IF OBJECT_ID('dbo.spCityMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCityMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spCityMaster_ListAll]
    @pCityID INT,
    @pStateID INT = 0,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        CTM.CityID,
        CTM.CityName + ISNULL(' - ' + SM.StateName, '') AS CityName,
        CTM.IsActive,
        CTM.StateZoneId,
        CTM.CityCategoryId,
        SM.StateName,
        SM.StateID,
        ZM.ZoneName,
        CCM.CityCategoryName,
        ISNULL(CTM.SourceFormId, 16) AS SourceFormId,
        CASE WHEN CTM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
    FROM dbo.tblCityMaster CTM WITH (NOLOCK)
    LEFT JOIN dbo.tblStateMaster SM WITH (NOLOCK) ON SM.StateID = CTM.StateID
    LEFT JOIN dbo.tblZoneMaster ZM WITH (NOLOCK) ON ZM.ZoneId = CTM.StateZoneID
    LEFT JOIN dbo.tblCityCategoryMaster CCM WITH (NOLOCK) ON CCM.CityCategoryId = CTM.CityCategoryId
    WHERE (@pCityID = 0 OR CTM.CityID = @pCityID)
      AND (@pStateID = 0 OR CTM.StateID = @pStateID)
      AND (@pIsActive = -1 OR CTM.IsActive = @pIsActive)
      AND (@pSourceFormId = 0 OR ISNULL(CTM.SourceFormId, 16) = @pSourceFormId)
      AND CTM.IsDeleted = 0
    ORDER BY CTM.CityName ASC;
END
GO

-- 3. Update spCityMaster_Add
IF OBJECT_ID('dbo.spCityMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCityMaster_Add];
GO

CREATE PROCEDURE [dbo].[spCityMaster_Add]
    @pCityID INT OUTPUT,
    @pStateID INT,
    @pZoneId INT,
    @pCityName VARCHAR(50),
    @pCityCategoryId INT,
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 16
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = DATEADD(mi, 26, (DATEADD(HH, 5, GETUTCDATE())));
        DECLARE @iCommandID TINYINT = 1;

        IF EXISTS (
            SELECT 1
            FROM dbo.tblCityMaster WITH (NOLOCK)
            WHERE CityName = @pCityName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 16) = ISNULL(NULLIF(@pSourceFormId, 0), 16)
        )
        BEGIN
            RAISERROR('City already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 3);
        END

        SELECT @pCityID = ISNULL(MAX(CityID), 0) + 1
        FROM dbo.tblCityMaster WITH (NOLOCK);

        INSERT INTO dbo.tblCityMaster
            (CityID, StateID, CityName, StateZoneId, CityCategoryId, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, SourceFormId)
        VALUES
            (@pCityID, @pStateID, @pCityName, @pZoneId, @pCityCategoryId, @pIsActive, 0, @iCommandID, @pCreateBy, @dCurrDateTime, ISNULL(NULLIF(@pSourceFormId, 0), 16));

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 4. Update spCityMaster_Update
IF OBJECT_ID('dbo.spCityMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCityMaster_Update];
GO

CREATE PROCEDURE [dbo].[spCityMaster_Update]
    @pCityID INT,
    @pStateID INT,
    @pZoneId INT,
    @pCityName VARCHAR(50),
    @pCityCategoryId INT,
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 16
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = DATEADD(mi, 26, (DATEADD(HH, 5, GETUTCDATE())));
        DECLARE @iCommandID TINYINT = 2;

        IF EXISTS (
            SELECT 1
            FROM dbo.tblCityMaster WITH (NOLOCK)
            WHERE CityName = @pCityName
              AND CityID <> @pCityID
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 16) = ISNULL(NULLIF(@pSourceFormId, 0), 16)
        )
        BEGIN
            RAISERROR('City already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pUpdateBy AND IsActive = 1
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 2);
        END

        UPDATE dbo.tblCityMaster
        SET CityName = @pCityName,
            StateID = @pStateID,
            StateZoneId = @pZoneId,
            CityCategoryId = @pCityCategoryId,
            IsActive = @pIsActive,
            CommandID = @iCommandID,
            UpdateDateTime = @dCurrDateTime,
            UpdateBy = @pUpdateBy
        WHERE CityID = @pCityID;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO
