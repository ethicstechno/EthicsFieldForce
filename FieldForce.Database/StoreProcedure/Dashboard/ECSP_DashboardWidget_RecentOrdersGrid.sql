SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_RecentOrdersGrid')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_RecentOrdersGrid;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_RecentOrdersGrid]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 10
        O.OrderId,
        FORMAT(O.OrderDate, 'dd/MM/yyyy') AS OrderDate,
        ISNULL(AM.AccountName, '-') AS AccountName,
        ISNULL(CTM.CategoryName, '-') AS CategoryName,
        CASE O.StatusId
            WHEN 2 THEN 'Completed'
            WHEN 1 THEN 'Pending'
            ELSE 'Raised'
        END AS Status,
        ISNULL(UM.FirstName + ' ' + UM.LastName, '-') AS CreatedBy
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblCategoryMaster CTM WITH (NOLOCK) ON CTM.CategoryMasterId = O.CategoryMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    ORDER BY O.OrderId DESC;
END
GO
