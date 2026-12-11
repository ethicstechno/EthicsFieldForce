IF OBJECT_ID('dbo.spUserRoleDataAccess_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserRoleDataAccess_Get];
GO

CREATE PROCEDURE [dbo].[spUserRoleDataAccess_Get]
(
    @pUserRoleId NUMERIC(18,0) = 0,
    @pReferenceTableId INT = 101
)
AS
BEGIN
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    IF @pReferenceTableId = 101
    BEGIN
        SELECT
            101 AS ReferenceTableId,
            DC.DashboardComponentId AS ReferenceRecordId,
            DC.ComponentTitle AS RecordName,
            ISNULL(DC.ChartType, '') AS SubLabel,
            CAST(CASE WHEN URDA.UserRoleDataAccessId IS NOT NULL THEN 1 ELSE 0 END AS BIT) AS HasAccess
        FROM dbo.DashboardComponent DC
        LEFT JOIN dbo.UserRoleDataAccess URDA
            ON URDA.ReferenceTableId = 101
            AND URDA.ReferenceRecordId = DC.DashboardComponentId
            AND URDA.UserRoleId = @pUserRoleId
            AND URDA.IsDeleted = 0
            AND URDA.IsActive = 1
        WHERE DC.IsDeleted = 0
          AND DC.IsActive = 1
        ORDER BY DC.ComponentTitle;
    END
END
GO
