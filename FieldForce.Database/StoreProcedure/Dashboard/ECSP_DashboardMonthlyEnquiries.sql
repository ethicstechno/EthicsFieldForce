SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardMonthlyEnquiries')
BEGIN
	DROP PROCEDURE ECSP_DashboardMonthlyEnquiries
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardMonthlyEnquiries]
    @DateFrom   DATETIME      = NULL,  -- date       (DateRange)
    @DateTo     DATETIME      = NULL,  -- date       (DateRange)
    @SearchText NVARCHAR(200) = NULL   -- searchText (Input)
AS
BEGIN
    SET NOCOUNT ON;
    -- Bubble chart: returning Month + two numeric series.
    -- DynamicChart.tsx auto-maps numeric arrays to {x, y, r} for bubble.
    -- Enquiries = y value, Converted = second bubble series.
    SELECT 'Jan' AS MonthName, 42 AS Enquiries, 35 AS Converted UNION ALL
    SELECT 'Feb',  58, 44 UNION ALL SELECT 'Mar',  51, 39 UNION ALL
    SELECT 'Apr',  73, 60 UNION ALL SELECT 'May',  67, 55 UNION ALL
    SELECT 'Jun',  89, 74 UNION ALL SELECT 'Jul',  95, 80 UNION ALL
    SELECT 'Aug',  82, 69 UNION ALL SELECT 'Sep',  78, 65 UNION ALL
    SELECT 'Oct',  91, 77 UNION ALL SELECT 'Nov',  88, 72 UNION ALL
    SELECT 'Dec', 104, 90;
END
GO
