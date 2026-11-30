SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_Calendar')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_Calendar;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_Calendar]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 20
        O.OrderId AS EventId,
        ('Order #' + CAST(O.OrderId AS VARCHAR(20)) + ' - ' + ISNULL(AM.AccountName, 'Customer')) AS ActivityTaskDetail,
        DATEADD(HOUR, 10, CAST(CAST(O.OrderDate AS DATE) AS DATETIME)) AS StartTime,
        DATEADD(HOUR, 11, CAST(CAST(O.OrderDate AS DATE) AS DATETIME)) AS EndTime,
        CASE O.StatusId
            WHEN 2 THEN 'Completed'
            WHEN 1 THEN 'Pending'
            ELSE 'Scheduled'
        END AS Status,
        'Order' AS SourceLabel,
        ISNULL(AM.AccountName, '') AS ReferenceName,
        ISNULL(UM.FirstName + ' ' + UM.LastName, 'FF') AS Avatars
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
      AND O.OrderDate IS NOT NULL
    ORDER BY O.OrderDate DESC;
END
GO
