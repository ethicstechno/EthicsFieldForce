SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_Kanban')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_Kanban;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_Kanban]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 12
        ('ORD-' + CAST(O.OrderId AS VARCHAR(20))) AS TicketNumber,
        ISNULL(AM.AccountName, 'Order #' + CAST(O.OrderId AS VARCHAR(20))) AS Title,
        CASE O.StatusId
            WHEN 2 THEN 'Done'
            WHEN 1 THEN 'In Progress'
            ELSE 'Backlog'
        END AS Stage,
        CASE O.StatusId
            WHEN 2 THEN 'Low'
            WHEN 1 THEN 'High'
            ELSE 'Medium'
        END AS Priority,
        ISNULL(UM.FirstName + ' ' + UM.LastName, 'Admin') AS AssignedTo,
        FORMAT(O.OrderDate, 'dd MMM') AS DueDate
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
    ORDER BY O.OrderId DESC;
END
GO
