SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_OrderFunnel')
    DROP PROCEDURE dbo.ECSP_DashboardChart_OrderFunnel;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardChart_OrderFunnel]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        CASE O.StatusId
            WHEN 0 THEN 'Raised'
            WHEN 1 THEN 'Pending'
            WHEN 2 THEN 'Completed'
            ELSE 'Other'
        END AS Stage,
        COUNT(DISTINCT O.OrderId) AS TotalCount
    FROM dbo.tblOrder O WITH (NOLOCK)
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    GROUP BY O.StatusId
    ORDER BY TotalCount DESC;
END
GO
