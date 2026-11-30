SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_EmbeddedReport')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_EmbeddedReport;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_EmbeddedReport]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 15
        O.OrderId,
        FORMAT(O.OrderDate, 'dd/MM/yyyy') AS OrderDate,
        ISNULL(AM.AccountName, '-') AS PartyName,
        CAST(ISNULL(OD.TotalAmount, 0) AS DECIMAL(18, 2)) AS Amount,
        CASE O.StatusId
            WHEN 2 THEN 'Completed'
            WHEN 1 THEN 'Pending'
            ELSE 'Raised'
        END AS Status
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN (
        SELECT OrderId, SUM(Amount) AS TotalAmount
        FROM dbo.tblOrderDetails WITH (NOLOCK)
        WHERE ISNULL(IsActive, 1) = 1
        GROUP BY OrderId
    ) OD ON OD.OrderId = O.OrderId
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    ORDER BY O.OrderId DESC;
END
GO
