-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for Product
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblProduct if missing
IF COL_LENGTH('dbo.tblProduct', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblProduct]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblProduct_SourceFormId] DEFAULT ((233));
END
GO

-- 2. Update spProduct_ListAll
IF OBJECT_ID('dbo.spProduct_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spProduct_ListAll];
GO

CREATE PROCEDURE [dbo].[spProduct_ListAll]
    @pProductId NUMERIC(18,0),
    @pIsActive SMALLINT = 1,
    @pSourceFormId BIGINT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        P.ProductId,
        P.ProductName,
        P.ProductGroupId,
        PG.ProductGroupName AS ProductGroup,
        P.Unit,
        P.AltUnit,
        P.ConversionFactor,
        P.MRP,
        P.SalesPrice1,
        P.SalesPrice2,
        P.ImgFilePath,
        P.IsActive,
        ISNULL(P.SourceFormId, 233) AS SourceFormId,
        CASE WHEN P.IsActive = 1 THEN 'Active' ELSE 'In Active' END AS DataStatus
    FROM dbo.tblProduct P WITH (NOLOCK)
    LEFT JOIN dbo.tblProductGroup PG ON P.ProductGroupId = PG.ProductGroupId
    WHERE (@pProductId = 0 OR P.ProductId = @pProductId)
      AND (@pIsActive = -1 OR P.IsActive = @pIsActive)
      AND (@pSourceFormId = 0 OR ISNULL(P.SourceFormId, 233) = @pSourceFormId)
    ORDER BY P.ProductId;
END
GO

-- 3. Update spProduct_InsertUpdate
IF OBJECT_ID('dbo.spProduct_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spProduct_InsertUpdate];
GO

CREATE PROCEDURE [dbo].[spProduct_InsertUpdate]
(
    @pProductId NUMERIC(18,0),
    @pProductName VARCHAR(100),
    @pProductGroupId NUMERIC(18,0),
    @pUnit VARCHAR(20),
    @pAltUnit VARCHAR(20),
    @pConversionFactor NUMERIC(28,15),
    @pMRP NUMERIC(18,4),
    @pSalesPrice1 NUMERIC(18,4),
    @pSalesPrice2 NUMERIC(18,4),
    @pImgFile VARCHAR(500),
    @pIsActive BIT,
    @pCreateBy NUMERIC(18,0),
    @pCatalogueFilePath VARCHAR(500),
    @pSourceFormId BIGINT = 233,
    @pReturnValue BIGINT OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    IF NOT EXISTS (SELECT 1 FROM dbo.tblProduct WITH (NOLOCK) WHERE ProductId = @pProductId)
    BEGIN
        INSERT INTO dbo.tblProduct
        (
            ProductName,
            ProductGroupId,
            Unit,
            AltUnit,
            ConversionFactor,
            MRP,
            SalesPrice1,
            SalesPrice2,
            ImgFilePath,
            IsActive,
            CreateBy,
            CreateDateTime,
            CatalogueFilePath,
            SourceFormId
        )
        VALUES
        (
            @pProductName,
            @pProductGroupId,
            @pUnit,
            @pAltUnit,
            @pConversionFactor,
            @pMRP,
            @pSalesPrice1,
            @pSalesPrice2,
            @pImgFile,
            @pIsActive,
            @pCreateBy,
            GETDATE(),
            @pCatalogueFilePath,
            ISNULL(NULLIF(@pSourceFormId, 0), 233)
        );

        SET @pProductId = SCOPE_IDENTITY();
        SET @pReturnValue = @pProductId;
    END
    ELSE
    BEGIN
        UPDATE dbo.tblProduct
        SET ProductName = @pProductName,
            ProductGroupId = @pProductGroupId,
            Unit = @pUnit,
            AltUnit = @pAltUnit,
            ConversionFactor = @pConversionFactor,
            MRP = @pMRP,
            SalesPrice1 = @pSalesPrice1,
            SalesPrice2 = @pSalesPrice2,
            ImgFilePath = @pImgFile,
            IsActive = @pIsActive,
            UpdateBy = @pCreateBy,
            UpdateDateTime = GETDATE(),
            CatalogueFilePath = @pCatalogueFilePath
        WHERE ProductId = @pProductId;

        SET @pReturnValue = @pProductId;
    END

    RETURN @pReturnValue;

    SET NOCOUNT OFF;
    SET XACT_ABORT OFF;
END
GO
