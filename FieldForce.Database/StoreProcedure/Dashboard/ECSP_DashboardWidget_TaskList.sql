SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_TaskList')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_TaskList;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_TaskList]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 10
        O.OrderId AS id,
        ('Follow-up Order #' + CAST(O.OrderId AS VARCHAR(20)) + ' - ' + ISNULL(AM.AccountName, 'Customer')) AS text,
        CASE WHEN O.StatusId = 2 THEN 1 ELSE 0 END AS done,
        CASE O.StatusId WHEN 2 THEN 'Low' WHEN 1 THEN 'High' ELSE 'Medium' END AS priority,
        FORMAT(O.OrderDate, 'dd MMM') AS due,
        ISNULL(UM.FirstName + ' ' + UM.LastName, 'User') AS owner
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
    ORDER BY O.OrderId DESC;
END
GO
