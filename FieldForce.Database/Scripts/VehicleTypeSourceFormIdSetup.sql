-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for VehicleType
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblVehicleTypeMaster if missing
IF COL_LENGTH('dbo.tblVehicleTypeMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblVehicleTypeMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblVehicleTypeMaster_SourceFormId] DEFAULT ((6));
END
GO

-- 2. Update spVehicleTypeMaster_ListAll
IF OBJECT_ID('dbo.spVehicleTypeMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spVehicleTypeMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spVehicleTypeMaster_ListAll]
    @pVehicleTypeID INT,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        SELECT
            TM.VehicleTypeID,
            TM.VehicleTypeName,
            TM.IsActive,
            ISNULL(TM.SourceFormId, 6) AS SourceFormId,
            CASE WHEN TM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
        FROM dbo.tblVehicleTypeMaster TM WITH (NOLOCK)
        WHERE (@pVehicleTypeID = 0 OR TM.VehicleTypeID = @pVehicleTypeID)
          AND (@pIsActive = -1 OR TM.IsActive = @pIsActive)
          AND (@pSourceFormId = 0 OR ISNULL(TM.SourceFormId, 6) = @pSourceFormId)
          AND TM.IsDeleted = 0
        ORDER BY TM.VehicleTypeID DESC;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 3. Update spVehicleTypeMaster_Add
IF OBJECT_ID('dbo.spVehicleTypeMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spVehicleTypeMaster_Add];
GO

CREATE PROCEDURE [dbo].[spVehicleTypeMaster_Add]
    @pVehicleTypeID INT OUTPUT,
    @pVehicleTypeName VARCHAR(50),
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 6
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblVehicleTypeMaster WITH (NOLOCK)
            WHERE VehicleTypeName = @pVehicleTypeName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 6) = ISNULL(NULLIF(@pSourceFormId, 0), 6)
        )
        BEGIN
            RAISERROR('VehicleType already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy AND IsActive = 1
        )
        BEGIN
            RAISERROR('Invalid/Inactive User', 16, 3);
        END

        SELECT @pVehicleTypeID = ISNULL(MAX(VehicleTypeID), 0) + 1
        FROM dbo.tblVehicleTypeMaster WITH (NOLOCK);

        INSERT INTO dbo.tblVehicleTypeMaster
            (VehicleTypeID, VehicleTypeName, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, SourceFormId)
        VALUES
            (@pVehicleTypeID, @pVehicleTypeName, @pIsActive, 0, 1, @pCreateBy, @dCurrDateTime, ISNULL(NULLIF(@pSourceFormId, 0), 6));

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

-- 4. Update spVehicleTypeMaster_Update
IF OBJECT_ID('dbo.spVehicleTypeMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spVehicleTypeMaster_Update];
GO

CREATE PROCEDURE [dbo].[spVehicleTypeMaster_Update]
    @pVehicleTypeID INT,
    @pVehicleTypeName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 6
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblVehicleTypeMaster WITH (NOLOCK)
            WHERE VehicleTypeID <> @pVehicleTypeID
              AND VehicleTypeName = @pVehicleTypeName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 6) = ISNULL(NULLIF(@pSourceFormId, 0), 6)
        )
        BEGIN
            RAISERROR('Vehicle Type exists for other entry!', 16, 1);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pUpdateBy AND IsActive = 1 AND IsDeleted = 0
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 4);
        END

        UPDATE dbo.tblVehicleTypeMaster WITH (ROWLOCK)
        SET VehicleTypeName = @pVehicleTypeName,
            IsActive = @pIsActive,
            CommandID = 2,
            UpdateBy = @pUpdateBy,
            UpdateDateTime = @dCurrDateTime
        WHERE VehicleTypeID = @pVehicleTypeID;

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
