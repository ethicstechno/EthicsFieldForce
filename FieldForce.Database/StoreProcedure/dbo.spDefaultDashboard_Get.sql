IF OBJECT_ID('dbo.spDefaultDashboard_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDefaultDashboard_Get];
GO

CREATE PROCEDURE spDefaultDashboard_Get
(
	@pLoginUserId numeric (18,0) = 0   
)    
AS  
BEGIN  

	IF EXISTS (SELECT 1 FROM tblUsers UM
	INNER JOIN dbo.UserRole UR
	ON UM.RoleId = UR.UserRoleId
	AND UM.UserId = @pLoginUserId
	INNER JOIN MenuMaster MM
	ON UR.DefaultDashboardFormId = MM.FormId)
	BEGIN
	
		SELECT
			MM.FormId AS formId,
			MM.MenuText AS menuText 
		FROM tblUsers UM
		INNER JOIN dbo.UserRole UR
		ON UM.RoleId = UR.UserRoleId
		AND UM.UserId = @pLoginUserId
		INNER JOIN MenuMaster MM
		ON UR.DefaultDashboardFormId = MM.FormId

	END
	ELSE
	BEGIN

		IF EXISTS (SELECT 1 FROM tblUsers UM
		INNER JOIN dbo.UserRole UR
		ON UM.RoleId = UR.UserRoleId
		AND UM.UserId = @pLoginUserId
		INNER JOIN MenuMaster MM
		ON UR.DefaultDashboardFormId = MM.FormId)
		BEGIN

			SELECT TOP 1
				MM.FormId AS formId,
				MM.MenuText AS menuText 
			FROM tblUsers UM
			INNER JOIN dbo.UserRole UR
			ON UM.RoleId = UR.UserRoleId
			AND UM.UserId = @pLoginUserId
			INNER JOIN MenuMaster MM
			ON UR.DefaultDashboardFormId = MM.FormId
			AND MM.MenuDescription LIKE '%Dashboard%'

		END
		ELSE
		BEGIN

			SELECT TOP 1
				0 AS formId,
				'Dashboard' AS menuText 			

		END

	END

END
GO
