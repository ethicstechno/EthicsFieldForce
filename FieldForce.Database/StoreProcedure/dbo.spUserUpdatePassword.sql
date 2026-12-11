IF OBJECT_ID('dbo.spUserUpdatePassword', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserUpdatePassword];
GO

CREATE PROCEDURE spUserUpdatePassword
(	
	@userMasterId numeric(18, 0),
	@password varchar(100)	
)
AS
BEGIN
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	UPDATE tblUsers 
	SET Password = @password
	WHERE UserId = @userMasterId

END
GO
