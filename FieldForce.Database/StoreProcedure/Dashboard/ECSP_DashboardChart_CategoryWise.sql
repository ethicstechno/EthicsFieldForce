SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_CategoryWise')
    DROP PROCEDURE dbo.ECSP_DashboardChart_CategoryWise;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardChart_CategoryWise]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 8
        ISNULL(CTM.CategoryName, 'General') AS CategoryName,
        COUNT(DISTINCT O.OrderId) AS Orders
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblCategoryMaster CTM WITH (NOLOCK) ON CTM.CategoryMasterId = O.CategoryMasterId
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    GROUP BY ISNULL(CTM.CategoryName, 'General')
    ORDER BY Orders DESC;
END
GO
