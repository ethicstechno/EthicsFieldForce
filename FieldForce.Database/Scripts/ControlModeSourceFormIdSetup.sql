-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for ControlMode
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblControlModeMaster if missing
IF COL_LENGTH('dbo.tblControlModeMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblControlModeMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblControlModeMaster_SourceFormId] DEFAULT ((9));
END
GO

-- 2. Update spControlModeMaster_ListAll
IF OBJECT_ID('dbo.spControlModeMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spControlModeMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spControlModeMaster_ListAll]
    @pControlModeID INT,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        SELECT
            TM.ControlModeID,
            TM.ControlModeName,
            TM.IsActive,
            ISNULL(TM.SourceFormId, 9) AS SourceFormId,
            CASE WHEN TM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
        FROM dbo.tblControlModeMaster TM WITH (NOLOCK)
        WHERE (@pControlModeID = 0 OR TM.ControlModeID = @pControlModeID)
          AND (@pIsActive = -1 OR TM.IsActive = @pIsActive)
          AND (@pSourceFormId = 0 OR ISNULL(TM.SourceFormId, 9) = @pSourceFormId)
          AND TM.IsDeleted = 0
        ORDER BY TM.ControlModeID DESC;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 3. Update spControlModeMaster_Add
IF OBJECT_ID('dbo.spControlModeMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spControlModeMaster_Add];
GO

CREATE PROCEDURE [dbo].[spControlModeMaster_Add]
    @pControlModeID INT OUTPUT,
    @pControlModeName VARCHAR(100),
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 9
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblControlModeMaster WITH (NOLOCK)
            WHERE ControlModeName = @pControlModeName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 9) = ISNULL(NULLIF(@pSourceFormId, 0), 9)
        )
        BEGIN
            RAISERROR('ControlMode already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 3);
        END

        SELECT @pControlModeID = ISNULL(MAX(ControlModeID), 0) + 1
        FROM dbo.tblControlModeMaster WITH (NOLOCK);

        INSERT INTO dbo.tblControlModeMaster
            (ControlModeID, ControlModeName, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, UpdateBy, UpdateDateTime, DeleteBy, DeleteDateTime, SourceFormId)
        VALUES
            (@pControlModeID, @pControlModeName, @pIsActive, 0, 1, @pCreateBy, @dCurrDateTime, 0, '', 0, '', ISNULL(NULLIF(@pSourceFormId, 0), 9));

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

-- 4. Update spControlModeMaster_Update
IF OBJECT_ID('dbo.spControlModeMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spControlModeMaster_Update];
GO

CREATE PROCEDURE [dbo].[spControlModeMaster_Update]
    @pControlModeID INT,
    @pControlModeName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 9
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblControlModeMaster WITH (NOLOCK)
            WHERE ControlModeName = @pControlModeName
              AND ControlModeID <> @pControlModeID
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 9) = ISNULL(NULLIF(@pSourceFormId, 0), 9)
        )
        BEGIN
            RAISERROR('ControlMode already exists!', 16, 1);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pUpdateBy AND IsActive = 1 AND IsDeleted = 0
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 4);
        END

        UPDATE dbo.tblControlModeMaster WITH (ROWLOCK)
        SET ControlModeName = @pControlModeName,
            IsActive = @pIsActive,
            CommandID = 2,
            UpdateBy = @pUpdateBy,
            UpdateDateTime = @dCurrDateTime
        WHERE ControlModeID = @pControlModeID;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO
