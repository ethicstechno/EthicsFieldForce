-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for Department
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblDepartmentMaster if missing
IF COL_LENGTH('dbo.tblDepartmentMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblDepartmentMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblDepartmentMaster_SourceFormId] DEFAULT ((7));
END
GO

-- 2. Update spDepartmentMaster_ListAll
IF OBJECT_ID('dbo.spDepartmentMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDepartmentMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spDepartmentMaster_ListAll]
    @pDepartmentID INT,
    @pOrganizationID INT = 0,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        SELECT
            TM.DepartmentID,
            TM.DepartmentName,
            TM.IsActive,
            ISNULL(TM.SourceFormId, 7) AS SourceFormId,
            CASE WHEN TM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
        FROM dbo.tblDepartmentMaster TM WITH (NOLOCK)
        WHERE (@pDepartmentID = 0 OR TM.DepartmentID = @pDepartmentID)
          AND (@pOrganizationID = 0 OR TM.OrganizationID = @pOrganizationID)
          AND (@pIsActive = -1 OR TM.IsActive = @pIsActive)
          AND (@pSourceFormId = 0 OR ISNULL(TM.SourceFormId, 7) = @pSourceFormId)
          AND TM.IsDeleted = 0
        ORDER BY TM.DepartmentID DESC;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 3. Update spDepartmentMaster_Add
IF OBJECT_ID('dbo.spDepartmentMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDepartmentMaster_Add];
GO

CREATE PROCEDURE [dbo].[spDepartmentMaster_Add]
    @pDepartmentID INT OUTPUT,
    @pOrganizationID INT = 0,
    @pDepartmentName VARCHAR(50),
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 7
AS
BEGIN
    BEGIN TRANSACTION;
    BEGIN TRY
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblDepartmentMaster WITH (NOLOCK)
            WHERE DepartmentName = @pDepartmentName
              AND OrganizationID = @pOrganizationID
              AND IsActive = 1
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 7) = ISNULL(NULLIF(@pSourceFormId, 0), 7)
        )
        BEGIN
            RAISERROR('DepartmentName already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy AND IsActive = 1 AND IsDeleted = 0
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 3);
        END

        SELECT @pDepartmentID = ISNULL(MAX(DepartmentID), 0) + 1
        FROM dbo.tblDepartmentMaster WITH (NOLOCK);

        INSERT INTO dbo.tblDepartmentMaster
            (DepartmentID, DepartmentName, OrganizationID, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, UpdateBy, UpdateDateTime, DeleteBy, DeleteDateTime, SourceFormId)
        VALUES
            (@pDepartmentID, @pDepartmentName, @pOrganizationID, @pIsActive, 0, 1, @pCreateBy, @dCurrDateTime, 0, '', 0, '', ISNULL(NULLIF(@pSourceFormId, 0), 7));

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

-- 4. Update spDepartmentMaster_Update
IF OBJECT_ID('dbo.spDepartmentMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDepartmentMaster_Update];
GO

CREATE PROCEDURE [dbo].[spDepartmentMaster_Update]
    @pDepartmentID INT,
    @pOrganizationID INT = 0,
    @pDepartmentName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 7
AS
BEGIN
    BEGIN TRANSACTION;
    BEGIN TRY
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblDepartmentMaster WITH (NOLOCK)
            WHERE DepartmentName = @pDepartmentName
              AND DepartmentID <> @pDepartmentID
              AND IsActive = 1
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 7) = ISNULL(NULLIF(@pSourceFormId, 0), 7)
        )
        BEGIN
            RAISERROR('DepartmentName already exists', 16, 3);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pUpdateBy AND IsActive = 1 AND IsDeleted = 0
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 4);
        END

        UPDATE dbo.tblDepartmentMaster WITH (ROWLOCK)
        SET DepartmentName = @pDepartmentName,
            OrganizationID = @pOrganizationID,
            IsActive = @pIsActive,
            CommandID = 2,
            UpdateBy = @pUpdateBy,
            UpdateDateTime = @dCurrDateTime
        WHERE DepartmentID = @pDepartmentID;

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
