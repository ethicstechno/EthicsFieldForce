IF OBJECT_ID('dbo.ECSP_MenuLayoutGet', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutGet;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutGet]
(
    @clientId INT = 1
)
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM dbo.MenuLayout WHERE ClientId = @clientId)
    BEGIN
        SELECT
            ML.MenuLayoutId,
            ML.ClientId,
            ML.FormId,
            ML.MenuText,
            ML.ParentId,
            ML.DisplayRank,
            ML.IsVisible,
            ML.IsFolder,
            ML.MenuType,
            ISNULL(M.NavigationUrl, '') AS NavigationUrl,
            ISNULL(M.Controller, '') AS Controller,
            ISNULL(M.Action, '') AS Action,
            ISNULL(M.MenuDescription, '') AS MenuDescription,
            CAST(1 AS BIT) AS IsOverride
        FROM dbo.MenuLayout ML WITH (NOLOCK)
        LEFT JOIN dbo.MenuMaster M WITH (NOLOCK)
            ON M.FormId = ML.FormId AND ML.MenuType = 'M'
        WHERE ML.ClientId = @clientId
        ORDER BY ML.DisplayRank, ML.FormId;
    END
    ELSE
    BEGIN
        SELECT
            CAST(0 AS BIGINT) AS MenuLayoutId,
            @clientId AS ClientId,
            M.FormId,
            M.MenuText,
            CAST(ISNULL(M.ParentId, 0) AS NUMERIC(18,0)) AS ParentId,
            ISNULL(M.DisplayRank, 1) AS DisplayRank,
            CAST(1 AS BIT) AS IsVisible,
            CAST(CASE WHEN EXISTS (SELECT 1 FROM dbo.MenuMaster C WHERE C.ParentId = M.FormId AND C.DeActivated = 0)
                      OR ISNULL(M.Controller, '') = '' THEN 1 ELSE 0 END AS BIT) AS IsFolder,
            'M' AS MenuType,
            ISNULL(M.NavigationUrl, '') AS NavigationUrl,
            ISNULL(M.Controller, '') AS Controller,
            ISNULL(M.Action, '') AS Action,
            ISNULL(M.MenuDescription, '') AS MenuDescription,
            CAST(0 AS BIT) AS IsOverride
        FROM dbo.MenuMaster M WITH (NOLOCK)
        WHERE M.DeActivated = 0
          AND M.FormId > 1
        ORDER BY ISNULL(M.DisplayRank, 9999), M.FormId;
    END
END
GO
