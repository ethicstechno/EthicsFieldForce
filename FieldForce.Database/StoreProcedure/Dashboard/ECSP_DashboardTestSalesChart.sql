SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardTestSalesChart')
    DROP PROCEDURE dbo.ECSP_DashboardTestSalesChart;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardTestSalesChart]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH MonthlyOrders AS (
        SELECT
            YEAR(O.OrderDate)  AS Yr,
            MONTH(O.OrderDate) AS Mo,
            FORMAT(O.OrderDate, 'MMM yyyy') AS MonthName,
            COUNT(DISTINCT O.OrderId) AS TotalOrders
        FROM dbo.tblOrder O WITH (NOLOCK)
        WHERE ISNULL(O.IsActive, 1) = 1
          AND O.OrderDate IS NOT NULL
          AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
          AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
        GROUP BY YEAR(O.OrderDate), MONTH(O.OrderDate), FORMAT(O.OrderDate, 'MMM yyyy')
    )
    SELECT TOP 12
        MonthName,
        TotalOrders AS Orders
    FROM MonthlyOrders
    ORDER BY Yr DESC, Mo DESC;
END
GO
