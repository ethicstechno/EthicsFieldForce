IF OBJECT_ID('dbo.spMoreOptionMenuList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMoreOptionMenuList_Get];
GO

/*******************************************************************
* PROCEDURE	: exec spMoreOptionMenuList_Get 0
* PURPOSE	: For GET Menu UserRole wise.
* REMARKS	: 
* CREATED ON: 20.01.2025
* AUTHOR	: GOLETAR NIKUNJ
********************************************************************/
CREATE PROCEDURE spMoreOptionMenuList_Get
(
	@pUserId NUMERIC(18,0)
)
--WITH ENCRYPTION
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	DECLARE @userRoleId numeric(18,0)=0

	SET @userRoleId = (SELECT TOP 1 RoleId FROM tblUsers WHERE UserId = @pUserId)
	
	SELECT
		MM.FormId,
		MM.MenuText AS FormName,
		CAST ( (CASE WHEN ISNULL(URD.AllowRights, 0) = 1 THEN 1 ELSE 0 END) AS BIT) AS AllowRights,
		'' AS IconPath,
		CAST(URD.AllowPrint AS BIT) AS AllowPrint
	FROM MenuMaster MM
	INNER JOIN UserRoleDetails URD
	ON URD.FormId = MM.FormId
	AND URD.UserRoleId = @userRoleId
	WHERE MM.IsAppMenu = 1
	AND MM.ParentId = 203

END
GO
