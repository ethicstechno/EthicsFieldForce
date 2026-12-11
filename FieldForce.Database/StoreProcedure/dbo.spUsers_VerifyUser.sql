IF OBJECT_ID('dbo.spUsers_VerifyUser', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUsers_VerifyUser];
GO

/*********************************************************************
SP Name		: spUsers_VerifyUser
Created By	: Aryan
Create On	: 2025-01-03
Modified By : 
Modified On : 
Description : spUsers_VerifyUser
**********************************************************************/

CREATE PROCEDURE spUsers_VerifyUser
(
	@pEmailId varchar(50)	
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON

	IF NOT EXISTS ( SELECT 1
					FROM tblUsers WITH (NOLOCK) 
					WHERE ( CompanyEmailId = @pEmailId	OR CompanyMobileNo = @pEmailId )
						AND IsActive = 1
						AND IsDeleted = 0 
					)
	BEGIN

		RAISERROR('Invalid/Inactive Login',16,1);

	END
		
	SELECT UM.UserID
		, (UM.FirstName + ' ' + UM.LastName) As UserName
		, UM.Password
		, UM.FirstName
		, UM.LastName
		, UM.RoleId		
		, UM.CompanyEmailId
		, UM.CompanyMobileNo
		, UM.IsActive		
		, UM.LastLoginDateTime	
		, UR.UserRoleName AS RoleName 		
	FROM tblUsers UM WITH (NOLOCK)
	INNER JOIN dbo.UserRole UR WITH (NOLOCK) 
	ON UR.UserRoleId = UM.RoleId
	AND ( UM.CompanyEmailId=@pEmailId OR UM.CompanyMobileNo=@pEmailId)		
	AND UM.IsActive = 1	
		
END
GO
