IF OBJECT_ID('dbo.spUserRoleDetailsDelete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserRoleDetailsDelete];
GO

/*******************************************************************
* PROCEDURE	: spUserRoleDetailsDelete
* PURPOSE	: USER ROLE Detail Delete
* REMARKS	: 
* CREATED ON: 02.12.2024
* AUTHOR	: Goletar.Nikunj
********************************************************************/
CREATE PROCEDURE spUserRoleDetailsDelete
(
		@userRoleId NUMERIC(18,0),
		@pReturnValue BIT OUT
)
--WITH ENCRYPTION
AS

BEGIN
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0

	IF EXISTS (SELECT 1 FROM UserRoleDetails  WITH(NOLOCK) WHERE UserRoleId=@userRoleId)
	BEGIN

		DELETE FROM UserRoleDetails 
		WHERE UserRoleId=@userRoleId
		
		SET @pReturnValue=1
	
	END
	RETURN @pReturnValue

END
GO
