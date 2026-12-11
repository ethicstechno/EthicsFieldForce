SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spUsersMap_ListAll')
    DROP PROCEDURE dbo.spUsersMap_ListAll;
GO

CREATE PROCEDURE [dbo].[spUsersMap_ListAll]
    @pUserId INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        U.UserId,
        LTRIM(RTRIM(
            CONCAT(
                ISNULL(U.FirstName, ''),
                CASE WHEN ISNULL(U.MiddleName, '') <> '' THEN ' ' + U.MiddleName ELSE '' END,
                CASE WHEN ISNULL(U.LastName, '') <> '' THEN ' ' + U.LastName ELSE '' END
            )
        )) AS UserName,
        ISNULL(U.PersonalMobileNo, '') AS PersonalMobileNo
    FROM dbo.tblUsers U WITH (NOLOCK)
    WHERE ISNULL(U.IsActive, 1) = 1
      AND ISNULL(U.IsDeleted, 0) = 0
      AND (@pUserId = 0 OR U.UserId = @pUserId)
    ORDER BY UserName ASC;
END
GO
