SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_OrderKPI')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_OrderKPI;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_OrderKPI]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Returning Title + Value (multiple rows) auto-enables Multi-Card KPI mode
    SELECT 1 AS DisplayOrder, 'Total Orders' AS Title, COUNT(DISTINCT O.OrderId) AS Value
    FROM dbo.tblOrder O WITH (NOLOCK)
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))

    UNION ALL

    SELECT 2 AS DisplayOrder, 'Completed Orders' AS Title, COUNT(DISTINCT O.OrderId) AS Value
    FROM dbo.tblOrder O WITH (NOLOCK)
    WHERE ISNULL(O.IsActive, 1) = 1
      AND O.StatusId = 2
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))

    UNION ALL

    SELECT 3 AS DisplayOrder, 'Active Users' AS Title, COUNT(1) AS Value
    FROM dbo.tblUsers U WITH (NOLOCK)
    WHERE ISNULL(U.IsActive, 1) = 1
      AND ISNULL(U.IsDeleted, 0) = 0

    UNION ALL

    SELECT 4 AS DisplayOrder, 'Total Parties' AS Title, COUNT(1) AS Value
    FROM dbo.tblAccountMaster AM WITH (NOLOCK)
    WHERE ISNULL(AM.IsActive, 1) = 1;
END
GO
