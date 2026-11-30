SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_RecentUsersList')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_RecentUsersList;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_RecentUsersList]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 10
        U.UserId AS Id,
        (ISNULL(U.FirstName, '') + ' ' + ISNULL(U.LastName, '')) AS Title,
        ISNULL(U.CompanyEmailId, U.PersonalEmailId) AS Subtitle,
        CASE WHEN ISNULL(U.IsActive, 1) = 1 THEN 'Active' ELSE 'Inactive' END AS Status,
        FORMAT(U.CreateDateTime, 'dd MMM yyyy') AS CreatedDate
    FROM dbo.tblUsers U WITH (NOLOCK)
    WHERE ISNULL(U.IsDeleted, 0) = 0
    ORDER BY U.UserId DESC;
END
GO
