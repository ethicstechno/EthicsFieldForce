SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_OrderGauge')
    DROP PROCEDURE dbo.ECSP_DashboardChart_OrderGauge;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardChart_OrderGauge]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        'Completion %' AS Metric,
        CASE
            WHEN COUNT(1) = 0 THEN 0
            ELSE CAST((SUM(CASE WHEN O.StatusId = 2 THEN 1.0 ELSE 0.0 END) * 100.0) / COUNT(1) AS DECIMAL(5, 1))
        END AS Percentage
    FROM dbo.tblOrder O WITH (NOLOCK)
    WHERE ISNULL(O.IsActive, 1) = 1;
END
GO
