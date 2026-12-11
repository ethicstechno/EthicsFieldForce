-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for Country
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblCountryMaster if missing
IF COL_LENGTH('dbo.tblCountryMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblCountryMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblCountryMaster_SourceFormId] DEFAULT ((13));
END
GO

-- 2. Update spCountryMaster_ListAll
IF OBJECT_ID('dbo.spCountryMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCountryMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spCountryMaster_ListAll]
    @pCountryID INT,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        CountryID,
        CountryCode,
        CountryName,
        IsActive,
        ISNULL(SourceFormId, 13) AS SourceFormId,
        CASE WHEN IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
    FROM dbo.tblCountryMaster WITH (NOLOCK)
    WHERE (@pCountryID = 0 OR CountryID = @pCountryID)
      AND (@pIsActive = -1 OR IsActive = @pIsActive)
      AND (@pSourceFormId = 0 OR ISNULL(SourceFormId, 13) = @pSourceFormId)
      AND IsDeleted = 0
    ORDER BY CountryID;
END
GO

-- 3. Update spCountryMaster_Add
IF OBJECT_ID('dbo.spCountryMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCountryMaster_Add];
GO

CREATE PROCEDURE [dbo].[spCountryMaster_Add]
    @pCountryID INT OUTPUT,
    @pCountryCode VARCHAR(5),
    @pCountryName VARCHAR(50),
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 13
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = DATEADD(mi, 26, (DATEADD(HH, 5, GETUTCDATE())));
        DECLARE @iCommandID TINYINT = 1;

        IF EXISTS (
            SELECT 1
            FROM dbo.tblCountryMaster WITH (NOLOCK)
            WHERE CountryName = @pCountryName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 13) = ISNULL(NULLIF(@pSourceFormId, 0), 13)
        )
        BEGIN
            RAISERROR('Country already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 3);
        END

        SELECT @pCountryID = ISNULL(MAX(CountryID), 0) + 1
        FROM dbo.tblCountryMaster WITH (NOLOCK);

        INSERT INTO dbo.tblCountryMaster
            (CountryID, CountryCode, CountryName, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, UpdateDateTime, SourceFormId)
        VALUES
            (@pCountryID, @pCountryCode, @pCountryName, @pIsActive, 0, @iCommandID, @pCreateBy, @dCurrDateTime, @dCurrDateTime, ISNULL(NULLIF(@pSourceFormId, 0), 13));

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

-- 4. Update spCountryMaster_Update
IF OBJECT_ID('dbo.spCountryMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCountryMaster_Update];
GO

CREATE PROCEDURE [dbo].[spCountryMaster_Update]
    @pCountryID INT,
    @pCountryCode VARCHAR(5),
    @pCountryName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 13
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();
        DECLARE @iCommandID TINYINT = 2;

        IF EXISTS (
            SELECT 1
            FROM dbo.tblCountryMaster WITH (NOLOCK)
            WHERE CountryName = @pCountryName
              AND CountryID <> @pCountryID
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 13) = ISNULL(NULLIF(@pSourceFormId, 0), 13)
        )
        BEGIN
            RAISERROR('Country already exists!', 16, 1);
        END

        UPDATE dbo.tblCountryMaster WITH (ROWLOCK)
        SET CountryCode = @pCountryCode,
            CountryName = @pCountryName,
            IsActive = @pIsActive,
            CommandID = @iCommandID,
            UpdateDateTime = @dCurrDateTime,
            UpdateBy = @pUpdateBy
        WHERE CountryID = @pCountryID;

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
