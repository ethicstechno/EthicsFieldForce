-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for Designation
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblDesignationMaster if missing
IF COL_LENGTH('dbo.tblDesignationMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblDesignationMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblDesignationMaster_SourceFormId] DEFAULT ((8));
END
GO

-- 2. Update spDesignationMaster_ListAll
IF OBJECT_ID('dbo.spDesignationMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDesignationMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spDesignationMaster_ListAll]
    @pDesignationID INT,
    @pOrganizationID INT = 0,
    @pDepartmentId INT = 0,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        SELECT
            TM.DesignationID,
            TM.DesignationName,
            TM.IsActive,
            DM.DepartmentName,
            TM.DepartmentId,
            ISNULL(TM.SourceFormId, 8) AS SourceFormId,
            CASE WHEN TM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
        FROM dbo.tblDesignationMaster TM WITH (NOLOCK)
        LEFT JOIN dbo.tblDepartmentMaster DM ON DM.DepartmentID = TM.DepartmentID
        WHERE TM.IsDeleted = 0
          AND (@pDesignationID = 0 OR TM.DesignationID = @pDesignationID)
          AND (@pDepartmentId = 0 OR TM.DepartmentID = @pDepartmentId)
          AND (@pOrganizationID = 0 OR TM.OrganizationID = @pOrganizationID)
          AND (@pIsActive = -1 OR TM.IsActive = @pIsActive)
          AND (@pSourceFormId = 0 OR ISNULL(TM.SourceFormId, 8) = @pSourceFormId)
        ORDER BY TM.DesignationID DESC;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 3. Update spDesignationMaster_Add
IF OBJECT_ID('dbo.spDesignationMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDesignationMaster_Add];
GO

CREATE PROCEDURE [dbo].[spDesignationMaster_Add]
    @pDesignationID INT OUTPUT,
    @pOrganizationID INT = 0,
    @pDepartmentID TINYINT = 0,
    @pDesignationName VARCHAR(50),
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 8
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblDesignationMaster WITH (NOLOCK)
            WHERE DesignationName = @pDesignationName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 8) = ISNULL(NULLIF(@pSourceFormId, 0), 8)
        )
        BEGIN
            RAISERROR('Designation already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 3);
        END

        SELECT @pDesignationID = ISNULL(MAX(DesignationID), 0) + 1
        FROM dbo.tblDesignationMaster WITH (NOLOCK);

        INSERT INTO dbo.tblDesignationMaster
            (DesignationID, DepartmentID, DesignationName, OrganizationID, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, UpdateBy, UpdateDateTime, DeleteBy, DeleteDateTime, SourceFormId)
        VALUES
            (@pDesignationID, @pDepartmentID, @pDesignationName, @pOrganizationID, @pIsActive, 0, 1, @pCreateBy, @dCurrDateTime, 0, '', 0, '', ISNULL(NULLIF(@pSourceFormId, 0), 8));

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

-- 4. Update spDesignationMaster_Update
IF OBJECT_ID('dbo.spDesignationMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDesignationMaster_Update];
GO

CREATE PROCEDURE [dbo].[spDesignationMaster_Update]
    @pDesignationID INT,
    @pOrganizationID INT = 0,
    @pDepartmentID TINYINT = 0,
    @pDesignationName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 8
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = GETDATE();

        IF EXISTS (
            SELECT 1
            FROM dbo.tblDesignationMaster WITH (NOLOCK)
            WHERE DesignationName = @pDesignationName
              AND DesignationID <> @pDesignationID
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 8) = ISNULL(NULLIF(@pSourceFormId, 0), 8)
        )
        BEGIN
            RAISERROR('Designation already exists', 16, 3);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pUpdateBy AND IsActive = 1 AND IsDeleted = 0
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 4);
        END

        UPDATE dbo.tblDesignationMaster WITH (ROWLOCK)
        SET DesignationName = @pDesignationName,
            DepartmentID = @pDepartmentID,
            OrganizationID = @pOrganizationID,
            IsActive = @pIsActive,
            CommandID = 2,
            UpdateBy = @pUpdateBy,
            UpdateDateTime = @dCurrDateTime
        WHERE DesignationID = @pDesignationID;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO
