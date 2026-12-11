-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for ExpenseType
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblExpenseTypeMaster if missing
IF COL_LENGTH('dbo.tblExpenseTypeMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblExpenseTypeMaster]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblExpenseTypeMaster_SourceFormId] DEFAULT ((10));
END
GO

-- 2. Update spExpenseTypeMaster_ListAll
IF OBJECT_ID('dbo.spExpenseTypeMaster_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spExpenseTypeMaster_ListAll];
GO

CREATE PROCEDURE [dbo].[spExpenseTypeMaster_ListAll]
    @pExpenseTypeId INT,
    @pControlModeId INT = 0,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        ISNULL(CTM.ExpenseTypeId, 0) AS ExpenseTypeId,
        ISNULL(CTM.VehicleTypeId, 0) AS VehicleTypeId,
        CTM.ExpenseTypeName,
        CTM.IsActive,
        SM.ControlModeName,
        SM.ControlModeId,
        ISNULL(CTM.SourceFormId, 10) AS SourceFormId,
        CASE WHEN CTM.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus,
        VTM.VEHICLETYPENAME AS VEHICLETYPENAME
    FROM dbo.tblExpenseTypeMaster CTM WITH (NOLOCK)
    LEFT JOIN dbo.tblControlModeMaster SM ON SM.ControlModeId = CTM.ControlModeId
    LEFT JOIN dbo.tblVehicleTypeMaster VTM WITH (NOLOCK) ON VTM.VehicleTypeId = CTM.VehicleTypeId
    WHERE (@pExpenseTypeId = 0 OR CTM.ExpenseTypeId = @pExpenseTypeId)
      AND (@pControlModeId = 0 OR CTM.ControlModeId = @pControlModeId)
      AND (@pIsActive = -1 OR CTM.IsActive = @pIsActive)
      AND (@pSourceFormId = 0 OR ISNULL(CTM.SourceFormId, 10) = @pSourceFormId)
      AND CTM.IsDeleted = 0
    ORDER BY CTM.ExpenseTypeName ASC;
END
GO

-- 3. Update spExpenseTypeMaster_Add
IF OBJECT_ID('dbo.spExpenseTypeMaster_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spExpenseTypeMaster_Add];
GO

CREATE PROCEDURE [dbo].[spExpenseTypeMaster_Add]
    @pExpenseTypeId INT OUTPUT,
    @pControlModeId TINYINT,
    @pVehicleTypeId TINYINT,
    @pExpenseTypeName VARCHAR(50),
    @pIsActive BIT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 10
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = DATEADD(mi, 26, (DATEADD(HH, 5, GETUTCDATE())));
        DECLARE @iCommandID TINYINT = 1;

        IF EXISTS (
            SELECT 1
            FROM dbo.tblExpenseTypeMaster WITH (NOLOCK)
            WHERE ExpenseTypeName = @pExpenseTypeName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 10) = ISNULL(NULLIF(@pSourceFormId, 0), 10)
        )
        BEGIN
            RAISERROR('Expense Type already exists', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pCreateBy
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 3);
        END

        SELECT @pExpenseTypeId = ISNULL(MAX(ExpenseTypeId), 0) + 1
        FROM dbo.tblExpenseTypeMaster WITH (NOLOCK);

        INSERT INTO dbo.tblExpenseTypeMaster
            (ExpenseTypeId, ControlModeId, ExpenseTypeName, VehicleTypeId, IsActive, IsDeleted, CommandID, CreateBy, CreateDateTime, UpdateDateTime, SourceFormId)
        VALUES
            (@pExpenseTypeId, @pControlModeId, @pExpenseTypeName, @pVehicleTypeId, @pIsActive, 0, @iCommandID, @pCreateBy, @dCurrDateTime, @dCurrDateTime, ISNULL(NULLIF(@pSourceFormId, 0), 10));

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

-- 4. Update spExpenseTypeMaster_Update
IF OBJECT_ID('dbo.spExpenseTypeMaster_Update', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spExpenseTypeMaster_Update];
GO

CREATE PROCEDURE [dbo].[spExpenseTypeMaster_Update]
    @pExpenseTypeId INT,
    @pControlModeId TINYINT,
    @pVehicleTypeId TINYINT,
    @pExpenseTypeName VARCHAR(50),
    @pIsActive BIT,
    @pUpdateBy INT,
    @pSourceFormId BIGINT = 10
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @dCurrDateTime DATETIME = DATEADD(mi, 26, (DATEADD(HH, 5, GETUTCDATE())));
        DECLARE @iCommandID TINYINT = 2;

        IF EXISTS (
            SELECT 1
            FROM dbo.tblExpenseTypeMaster WITH (NOLOCK)
            WHERE ExpenseTypeId <> @pExpenseTypeId
              AND ExpenseTypeName = @pExpenseTypeName
              AND IsDeleted = 0
              AND ISNULL(SourceFormId, 10) = ISNULL(NULLIF(@pSourceFormId, 0), 10)
        )
        BEGIN
            RAISERROR('Expense type is already exists!', 16, 2);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUsers WITH (NOLOCK)
            WHERE UserID = @pUpdateBy AND IsActive = 1
        )
        BEGIN
            RAISERROR('Invalid/Inactive logged in User', 16, 2);
        END

        UPDATE dbo.tblExpenseTypeMaster
        SET ExpenseTypeName = @pExpenseTypeName,
            ControlModeId = @pControlModeId,
            VehicleTypeId = @pVehicleTypeId,
            IsActive = @pIsActive,
            CommandID = @iCommandID,
            UpdateDateTime = @dCurrDateTime,
            UpdateBy = @pUpdateBy
        WHERE ExpenseTypeId = @pExpenseTypeId;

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
