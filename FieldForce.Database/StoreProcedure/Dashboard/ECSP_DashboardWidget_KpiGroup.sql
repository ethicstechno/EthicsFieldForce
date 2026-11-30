SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_KpiGroup')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_KpiGroup;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_KpiGroup]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 'Total Orders' AS Label, COUNT(1) AS Value
    FROM dbo.tblOrder WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1
    UNION ALL
    SELECT 'Completed Orders', COUNT(1)
    FROM dbo.tblOrder WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1 AND StatusId = 2
    UNION ALL
    SELECT 'Pending Orders', COUNT(1)
    FROM dbo.tblOrder WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1 AND StatusId IN (0, 1)
    UNION ALL
    SELECT 'Active Users', COUNT(1)
    FROM dbo.tblUsers WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0
    UNION ALL
    SELECT 'Active Parties', COUNT(1)
    FROM dbo.tblAccountMaster WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1;
END
GO
