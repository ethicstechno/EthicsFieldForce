IF OBJECT_ID('dbo.ECSP_MenuLayoutReset', 'P') IS NOT NULL
    DROP PROCEDURE dbo.ECSP_MenuLayoutReset;
GO

CREATE PROCEDURE [dbo].[ECSP_MenuLayoutReset]
(
    @clientId INT = 1
)
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM dbo.MenuLayout WHERE ClientId = @clientId;
    SELECT 1 AS Success, 'Menu layout reset to default.' AS Message;
END
GO
