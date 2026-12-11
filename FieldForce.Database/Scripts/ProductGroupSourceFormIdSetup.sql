-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for ProductGroup
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblProductGroup if missing
IF COL_LENGTH('dbo.tblProductGroup', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblProductGroup]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblProductGroup_SourceFormId] DEFAULT ((234));
END
GO

-- 2. Update spProductGroup_ListAll
IF OBJECT_ID('dbo.spProductGroup_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spProductGroup_ListAll];
GO

CREATE PROCEDURE [dbo].[spProductGroup_ListAll]
    @pProductGroupID INT,
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        P.ProductGroupID,
        P.ParentProductGroupId,
        ISNULL(P1.ProductGroupName, '') AS ParentProductGroupName,
        P.ProductGroupName,
        P.IsActive,
        ISNULL(P.SourceFormId, 234) AS SourceFormId,
        CASE WHEN P.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
    FROM dbo.tblProductGroup P WITH (NOLOCK)
    LEFT JOIN dbo.tblProductGroup P1 ON P.ParentProductGroupId = P1.ProductGroupID
    WHERE (@pProductGroupID = 0 OR P.ProductGroupID = @pProductGroupID)
      AND (@pIsActive = -1 OR P.IsActive = @pIsActive)
      AND (@pSourceFormId = 0 OR ISNULL(P.SourceFormId, 234) = @pSourceFormId)
    ORDER BY P.ProductGroupID;
END
GO

-- 3. Update spProductGroup_InsertUpdate
IF OBJECT_ID('dbo.spProductGroup_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spProductGroup_InsertUpdate];
GO

CREATE PROCEDURE [dbo].[spProductGroup_InsertUpdate]
(
    @pProductGroupID INT,
    @pParentProductGroupID INT,
    @pProductGroupName VARCHAR(100),
    @pIsActive BIT,
    @pCreateBy NUMERIC(18,0),
    @pSourceFormId BIGINT = 234,
    @pReturnValue BIGINT OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    IF NOT EXISTS (SELECT 1 FROM dbo.tblProductGroup WITH (NOLOCK) WHERE ProductGroupID = @pProductGroupID)
    BEGIN
        INSERT INTO dbo.tblProductGroup
        (
            ParentProductGroupID,
            ProductGroupName,
            IsActive,
            CreateBy,
            CreateDateTime,
            SourceFormId
        )
        VALUES
        (
            @pParentProductGroupID,
            @pProductGroupName,
            @pIsActive,
            @pCreateBy,
            GETDATE(),
            ISNULL(NULLIF(@pSourceFormId, 0), 234)
        );

        SET @pProductGroupID = SCOPE_IDENTITY();
        SET @pReturnValue = @pProductGroupID;
    END
    ELSE
    BEGIN
        UPDATE dbo.tblProductGroup
        SET ParentProductGroupID = @pParentProductGroupID,
            ProductGroupName = @pProductGroupName,
            IsActive = @pIsActive,
            UpdateBy = @pCreateBy,
            UpdateDateTime = GETDATE()
        WHERE ProductGroupID = @pProductGroupID;

        SET @pReturnValue = @pProductGroupID;
    END

    RETURN @pReturnValue;

    SET NOCOUNT OFF;
    SET XACT_ABORT OFF;
END
GO
