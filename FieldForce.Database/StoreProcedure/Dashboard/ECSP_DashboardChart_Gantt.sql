SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_Gantt')
    DROP PROCEDURE dbo.ECSP_DashboardChart_Gantt;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardChart_Gantt]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 8
        O.OrderId AS id,
        ('Order #' + CAST(O.OrderId AS VARCHAR(20)) + ' - ' + ISNULL(AM.AccountName, 'Customer')) AS name,
        ISNULL(UM.FirstName + ' ' + UM.LastName, 'User') AS owner,
        CASE O.StatusId
            WHEN 2 THEN 'Completed'
            WHEN 1 THEN 'In Progress'
            ELSE 'Planned'
        END AS status,
        CASE O.StatusId
            WHEN 2 THEN 100
            WHEN 1 THEN 60
            ELSE 25
        END AS progress,
        O.OrderDate AS startDate,
        DATEADD(DAY, 7, O.OrderDate) AS endDate
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
      AND O.OrderDate IS NOT NULL
    ORDER BY O.OrderDate DESC;
END
GO
