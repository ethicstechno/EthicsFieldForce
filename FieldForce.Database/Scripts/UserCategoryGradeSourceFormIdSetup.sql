-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for UserCategoryGrade
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblUserCategoryGrades if missing
IF COL_LENGTH('dbo.tblUserCategoryGrades', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblUserCategoryGrades]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblUserCategoryGrades_SourceFormId] DEFAULT ((18));
END
GO

-- 2. Update spEmployeeCategoryGrade_ListAll
IF OBJECT_ID('dbo.spEmployeeCategoryGrade_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spEmployeeCategoryGrade_ListAll];
GO

CREATE PROCEDURE [dbo].[spEmployeeCategoryGrade_ListAll]
    @pUserCategoryGradeId INT = 0,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    BEGIN TRY
        SET NOCOUNT ON;

        SELECT
            UCG.UserCategoryGradeId,
            ISNULL(UCG.UserCategoryGradeName, '') AS UserCategoryGradeName,
            CASE WHEN UCG.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus,
            UCG.IsActive,
            ISNULL(UCG.SourceFormId, 18) AS SourceFormId
        FROM dbo.tblUserCategoryGrades UCG WITH (NOLOCK)
        WHERE (@pUserCategoryGradeId = 0 OR UCG.UserCategoryGradeId = @pUserCategoryGradeId)
          AND (@pSourceFormId = 0 OR ISNULL(UCG.SourceFormId, 18) = @pSourceFormId)
          AND ISNULL(UCG.IsDeleted, 0) = 0
        ORDER BY UCG.UserCategoryGradeName ASC;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE(),
                @ErrorSeverity INT = ERROR_SEVERITY(),
                @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH;
END
GO

-- 3. Update spEmployeeCategoryGrade_Add
IF OBJECT_ID('dbo.spEmployeeCategoryGrade_Add', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spEmployeeCategoryGrade_Add];
GO

CREATE PROCEDURE [dbo].[spEmployeeCategoryGrade_Add]
    @pUserCategoryGradeId INT,
    @pCityCategoryId INT,
    @pExpenseTypeId INT,
    @pControlModeID INT,
    @pUserCategoryGradeName VARCHAR(50),
    @pVehicleTypeID INT,
    @pLimit MONEY,
    @pUserId INT,
    @pCreateBy INT,
    @pSourceFormId BIGINT = 18
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        SET NOCOUNT ON;

        DECLARE @iUserCategoryGradeDetailId INT = 0;

        IF @pUserCategoryGradeId = 0
        BEGIN
            SELECT @pUserCategoryGradeId = ISNULL(MAX(UserCategoryGradeId), 0) + 1
            FROM dbo.tblUserCategoryGrades WITH (NOLOCK);
        END

        IF EXISTS (
            SELECT 1
            FROM dbo.tblUserCategoryGrades WITH (NOLOCK)
            WHERE UserCategoryGradeName = @pUserCategoryGradeName
              AND ISNULL(IsDeleted, 0) = 0
              AND ISNULL(SourceFormId, 18) = ISNULL(NULLIF(@pSourceFormId, 0), 18)
        )
        BEGIN
            RAISERROR('This User Category/Grade Name already entered!', 16, 3);
        END

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUserCategoryGrades WITH (NOLOCK)
            WHERE UserCategoryGradeName = @pUserCategoryGradeName
              AND ISNULL(IsDeleted, 0) = 0
              AND ISNULL(SourceFormId, 18) = ISNULL(NULLIF(@pSourceFormId, 0), 18)
        )
        BEGIN
            INSERT INTO dbo.tblUserCategoryGrades
                (UserCategoryGradeId, UserCategoryGradeName, IsActive, IsDeleted, CommandId, CreateBy, CreateDateTime, SourceFormId)
            VALUES
                (@pUserCategoryGradeId, @pUserCategoryGradeName, 1, 0, 1, @pCreateBy, GETDATE(), ISNULL(NULLIF(@pSourceFormId, 0), 18));
        END
        ELSE
        BEGIN
            SELECT @pUserCategoryGradeId = UserCategoryGradeId
            FROM dbo.tblUserCategoryGrades WITH (NOLOCK)
            WHERE UserCategoryGradeName = @pUserCategoryGradeName
              AND ISNULL(IsDeleted, 0) = 0
              AND ISNULL(SourceFormId, 18) = ISNULL(NULLIF(@pSourceFormId, 0), 18);
        END

        SELECT @iUserCategoryGradeDetailId = ISNULL(MAX(UserCategoryGradeDetailId), 0) + 1
        FROM dbo.tblUserCategoryGradeDetail WITH (NOLOCK);

        IF NOT EXISTS (
            SELECT 1
            FROM dbo.tblUserCategoryGradeDetail WITH (NOLOCK)
            WHERE UserCategoryGradeId = @pUserCategoryGradeId
              AND CityCategoryId = @pCityCategoryId
              AND ExpenseTypeId = @pExpenseTypeId
              AND ControlModeId = @pControlModeID
              AND VehicleTypeId = @pVehicleTypeID
        )
        BEGIN
            INSERT INTO dbo.tblUserCategoryGradeDetail
                (UserCategoryGradeDetailId, UserCategoryGradeId, UserId, CityCategoryId, ExpenseTypeId, ControlModeId, VehicleTypeId, Limit, IsActive, IsDeleted, CommandId, CreateBy, CreateDateTime)
            VALUES
                (@iUserCategoryGradeDetailId, @pUserCategoryGradeId, @pUserId, @pCityCategoryId, @pExpenseTypeId, @pControlModeID, @pVehicleTypeID, @pLimit, 1, 0, 1, @pCreateBy, GETDATE());
        END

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
