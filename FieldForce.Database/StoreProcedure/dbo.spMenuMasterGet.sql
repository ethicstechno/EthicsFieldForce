IF OBJECT_ID('dbo.spMenuMasterGet', 'P') IS NOT NULL
    DROP PROCEDURE dbo.spMenuMasterGet;
GO

CREATE PROCEDURE [dbo].[spMenuMasterGet]
(
    @userRoleId NUMERIC(18,0) = 1,
    @isAppReport INT = 0
)
AS
BEGIN
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    DECLARE @parentID NUMERIC(18,0) = 0;
    DECLARE @hasLayout BIT = CASE WHEN EXISTS (SELECT 1 FROM dbo.MenuLayout WHERE ClientId = 1) THEN 1 ELSE 0 END;

    CREATE TABLE #temp
    (
        MenuLevel SMALLINT,
        FormId NUMERIC(18,0),
        MenuText VARCHAR(100) COLLATE DATABASE_DEFAULT,
        MenuDescription NVARCHAR(510) COLLATE DATABASE_DEFAULT,
        NavigationUrl NVARCHAR(510) COLLATE DATABASE_DEFAULT,
        ParentId INT,
        DeActivated BIT,
        Controller NVARCHAR(510) COLLATE DATABASE_DEFAULT,
        Action NVARCHAR(510) COLLATE DATABASE_DEFAULT,
        Class NVARCHAR(100) COLLATE DATABASE_DEFAULT,
        ImageSrc NVARCHAR(200) COLLATE DATABASE_DEFAULT,
        DisplayRank INT,
        HasAccess BIT,
        UserRoleDetailsId NUMERIC(18,0),
        AllowRights BIT,
        AllowAdd BIT,
        AllowDelete BIT,
        AllowEdit BIT,
        AllowView BIT,
        MenuType CHAR(1) COLLATE DATABASE_DEFAULT,
        AllowPrint BIT,
        IsAppReport BIT
    );

    INSERT INTO #temp
    SELECT
        CASE WHEN ML.ParentId = 1 THEN 2 ELSE M.MenuLevel END,
        M.FormId,
        ISNULL(ML.MenuText, M.MenuText) COLLATE DATABASE_DEFAULT,
        M.MenuDescription COLLATE DATABASE_DEFAULT,
        M.NavigationUrl COLLATE DATABASE_DEFAULT,
        CAST(ISNULL(ML.ParentId, M.ParentId) AS INT) AS ParentId,
        M.DeActivated,
        M.Controller COLLATE DATABASE_DEFAULT,
        M.Action COLLATE DATABASE_DEFAULT,
        M.Class COLLATE DATABASE_DEFAULT,
        M.ImageSrc COLLATE DATABASE_DEFAULT,
        ISNULL(ML.DisplayRank, ISNULL(M.DisplayRank, 9999)) AS DisplayRank,
        (CASE WHEN ISNULL(URD.FormId, 0) > 0 THEN 1 ELSE 0 END) AS HasAccess,
        ISNULL(URD.UserRoleDetailsId, 0),
        ISNULL(URD.AllowRights, 0),
        ISNULL(URD.AllowAdd, 0),
        ISNULL(URD.AllowDelete, 0),
        ISNULL(URD.AllowEdit, 0),
        ISNULL(URD.AllowView, 0),
        'M' COLLATE DATABASE_DEFAULT AS MenuType,
        ISNULL(URD.AllowPrint, 0),
        M.IsAppMenu AS IsAppReport
    FROM dbo.MenuMaster M
    INNER JOIN dbo.UserRoleDetails URD
        ON URD.FormId = M.FormId
        AND URD.UserRoleId = @userRoleId
        AND URD.MenuType = 'M'
    LEFT JOIN dbo.MenuLayout ML
        ON ML.ClientId = 1 AND ML.FormId = M.FormId AND ML.MenuType = 'M'
    WHERE M.DeActivated = 0
      AND (@hasLayout = 0 OR M.FormId = 1 OR ISNULL(ML.IsVisible, 1) = 1)

    UNION
    SELECT
        2 AS MenuLevel,
        RPT.ReportSetupId AS FormId,
        ReportName COLLATE DATABASE_DEFAULT AS MenuText,
        ReportName COLLATE DATABASE_DEFAULT AS MenuDescription,
        '' COLLATE DATABASE_DEFAULT AS NavigationUrl,
        0 AS ParentId,
        0 AS DeActivated,
        'Report' COLLATE DATABASE_DEFAULT AS Controller,
        ReportName COLLATE DATABASE_DEFAULT AS Action,
        '' COLLATE DATABASE_DEFAULT AS Class,
        '' COLLATE DATABASE_DEFAULT AS ImageSrc,
        1 AS DisplayRank,
        ISNULL(URD.FormId, 0),
        ISNULL(URD.UserRoleDetailsId, 0),
        ISNULL(URD.AllowRights, 0),
        ISNULL(URD.AllowAdd, 0),
        ISNULL(URD.AllowDelete, 0),
        ISNULL(URD.AllowEdit, 0),
        ISNULL(URD.AllowView, 0),
        'R' COLLATE DATABASE_DEFAULT AS MenuType,
        ISNULL(URD.AllowPrint, 0),
        IsAppReport
    FROM dbo.tblReportSetup RPT
    INNER JOIN dbo.UserRoleDetails URD
        ON URD.FormId = RPT.ReportSetupId
        AND URD.MenuType = 'R'
        AND URD.UserRoleId = @userRoleId
    WHERE RPT.IsActive = 1
      AND (@isAppReport = 2 OR RPT.IsAppReport = CAST(@isAppReport AS BIT));

    SELECT @parentID = FormId FROM dbo.MenuMaster WHERE MenuText = 'Reports';
    UPDATE #temp SET ParentId = @parentID WHERE ParentId = 0 AND MenuType = 'R';

    IF NOT EXISTS (SELECT 1 FROM #temp WHERE MenuType = 'M' AND FormId = 12)
    BEGIN
        IF EXISTS (
            SELECT 1 FROM dbo.UserRoleDetails URD
            INNER JOIN dbo.UserRole UR ON UR.UserRoleId = URD.UserRoleId
            WHERE URD.UserRoleId = @userRoleId AND UR.UserRoleName LIKE 'Admin'
        )
        BEGIN
            INSERT INTO #temp
            SELECT
                M.MenuLevel, M.FormId, M.MenuText, M.MenuDescription, M.NavigationUrl,
                M.ParentId, M.DeActivated, M.Controller, M.Action, M.Class, M.ImageSrc,
                ISNULL(M.DisplayRank, 9999), 1, 0, 1, 1, 1, 1, 1, 'M', 1, M.IsAppMenu
            FROM dbo.MenuMaster M
            WHERE M.DeActivated = 0 AND M.FormId IN (4, 12);
        END
    END

    SELECT *, ROW_NUMBER() OVER (ORDER BY (SELECT 100)) row_num
    FROM #temp
    ORDER BY DisplayRank, MenuType, FormId;

    IF OBJECT_ID('tempdb.dbo.#temp', 'U') IS NOT NULL DROP TABLE #temp;
END
GO
