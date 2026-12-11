IF OBJECT_ID('dbo.spGeneratePdf', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spGeneratePdf];
GO

-- New SP : Mohit 20250830
CREATE PROCEDURE spGeneratePdf
(
   @pProductIds VARCHAR(MAX) = NULL
)
AS
BEGIN

    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    CREATE TABLE #TempProducts
    (
        ProductId INT NULL,
        ProductName NVARCHAR(200) NULL,
        FilePath NVARCHAR(500) NULL,
        PageType NVARCHAR(50) NULL
    );

    -- First Page Image
    INSERT INTO #TempProducts 
    (
           ProductId, 
           ProductName, 
           FilePath, 
           PageType
    )
    SELECT 
        NULL AS ProductId,
        'First Page' AS ProductName,
        --'/ProductImage/ethicslogo.png' AS FilePath,
		'/ProductImage/ESTARO-ULIVO_1-300x300.jpg' AS FilePath, -- Mohit Change 20251031
        'First' AS PageType;

    IF (@pProductIds IS NULL OR LTRIM(RTRIM(@pProductIds)) = '')
    BEGIN

        INSERT INTO #TempProducts 
        (
            ProductId, 
            ProductName, 
            FilePath, 
            PageType
        )
        SELECT 
             ProductId, 
             ProductName, 
             FilePath, 
             'Normal' 
        FROM Munim001..XXtblProduct;

    END
    ELSE
    BEGIN

        ;WITH ProductCTE AS
        (
            SELECT LTRIM(RTRIM(value)) AS ProductId
            FROM STRING_SPLIT(@pProductIds, ',')
        )

        INSERT INTO #TempProducts 
        (
             ProductId, 
             ProductName, 
             FilePath, 
             PageType
        )
        SELECT 
             p.ProductId, 
             p.ProductName, 
             p.FilePath, 
             'Normal'
        FROM Munim001..XXtblProduct p
        INNER JOIN ProductCTE c ON p.ProductId = c.ProductId;

    END

    -- Last Page Image 
    INSERT INTO #TempProducts 
    (
        ProductId, 
        ProductName, 
        FilePath, 
        PageType
    )
    SELECT 
        NULL AS ProductId,
        'Last Page' AS ProductName,
        --'/ProductImage/ethicslogo.png' AS FilePath,
		'/ProductImage/ESTARO-ULIVO_1-300x300.jpg' AS FilePath, -- Mohit Change 20251031
        'Last' AS PageType;

    SELECT * FROM #TempProducts;

    DROP TABLE IF EXISTS #TempProducts;

    SET NOCOUNT OFF;

END
GO
