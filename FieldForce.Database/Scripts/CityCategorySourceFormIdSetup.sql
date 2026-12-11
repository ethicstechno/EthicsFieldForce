-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for CityCategory
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblCityCategoryMaster if missing
IF COL_LENGTH('dbo.tblCityCategoryMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblCityCategoryMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblCityCategoryMaster_SourceFormId] DEFAULT ((17));
END
GO

-- 2. Update spCityCategoryMaster_ListAll
IF OBJECT_ID('dbo.spCityCategoryMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCityCategoryMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spCityCategoryMaster_ListAll]
    @pCityCategoryID INT,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        SELECT
            TM.CityCategoryID,
            TM.CityCategoryName,
            TM.IsActive,
            ISNULL(TM.SourceFormId, 17) AS SourceFormId,
            CASE WHEN TM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
        FROM dbo.tblCityCategoryMaster TM WITH (NOLOCK)
        WHERE (@pCityCategoryID = 0 OR TM.CityCategoryID = @pCityCategoryID)
          AND (@pIsActive = -1 OR TM.IsActive = @pIsActive)
          AND (@pSourceFormId = 0 OR ISNULL(TM.SourceFormId, 17) = @pSourceFormId)
          AND TM.IsDeleted = 0
        ORDER BY TM.CityCategoryID DESC;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 3. Update spCityCategoryMaster_Add
IF OBJECT_ID('dbo.spCityCategoryMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCityCategoryMaster_Add];
GO

CREATE PROCEDURE [dbo].[spCityCategoryMaster_Add]
    @pCityCategoryID INT OUTPUT,
    @pCityCategoryName VARCHAR(50),
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 17
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblCityCategoryMaster WITH (NOLOCK)
            WHERE CityCategoryName = @pCityCategoryName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 17) = ISNULL(NULLIF(@pSourceFormId, 0), 17)
        )
        BEGIN
            RAISERROR('CityCategory already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 3);
        END

        SELECT @pCityCategoryID = ISNULL(MAX(CityCategoryID), 0) + 1
        FROM dbo.tblCityCategoryMaster WITH (NOLOCK);

        INSERT INTO dbo.tblCityCategoryMaster
            (CityCategoryID, CityCategoryName, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, UpdateBy, UpdateDateTime, DeleteBy, DeleteDateTime, SourceFormId)
        VALUES
            (@pCityCategoryID, @pCityCategoryName, @pIsActive, 0, 1, @pCreateBy, @dCurrDateTime, 0, '', 0, '', ISNULL(NULLIF(@pSourceFormId, 0), 17));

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

-- 4. Update spCityCategoryMaster_Update
IF OBJECT_ID('dbo.spCityCategoryMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCityCategoryMaster_Update];
GO

CREATE PROCEDURE [dbo].[spCityCategoryMaster_Update]
    @pCityCategoryID INT,
    @pCityCategoryName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 17
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblCityCategoryMaster WITH (NOLOCK)
            WHERE CityCategoryName = @pCityCategoryName
              AND CityCategoryID <> @pCityCategoryID
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 17) = ISNULL(NULLIF(@pSourceFormId, 0), 17)
        )
        BEGIN
            RAISERROR('City Category already exists!', 16, 1);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pUpdateBy AND IsActive = 1 AND IsDeleted = 0
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 4);
        END

        UPDATE dbo.tblCityCategoryMaster WITH (ROWLOCK)
        SET CityCategoryName = @pCityCategoryName,
            IsActive = @pIsActive,
            CommandID = 2,
            UpdateBy = @pUpdateBy,
            UpdateDateTime = @dCurrDateTime
        WHERE CityCategoryID = @pCityCategoryID;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO
