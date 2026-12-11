IF OBJECT_ID('dbo.ECSP_AvailableFormsGet', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_AvailableFormsGet;
GO

CREATE PROCEDURE [dbo].[ECSP_AvailableFormsGet]
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        M.FormId,
        M.MenuText,
        ISNULL(M.NavigationUrl, '') AS NavigationUrl,
        ISNULL(M.Controller, '') AS Controller,
        ISNULL(M.Action, '') AS Action,
        'M' AS MenuType,
        CAST(CASE WHEN ISNULL(M.Controller, '') <> '' THEN 1 ELSE 0 END AS BIT) AS IsApplicableClone
    FROM dbo.MenuMaster M WITH (NOLOCK)
    WHERE M.DeActivated = 0
      AND M.FormId > 1
    ORDER BY M.MenuText;
END
GO
