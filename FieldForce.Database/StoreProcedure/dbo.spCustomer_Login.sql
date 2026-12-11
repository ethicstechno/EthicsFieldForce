IF OBJECT_ID('dbo.spCustomer_Login', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCustomer_Login];
GO

/*********************************************************************
SP Name		: spCustomer_Login
Created By	: Rank Mohit
Create On	: 2025-07-15
Modified By : 
Modified On : 
Description : Record in Customer Login  -- NEW STORED PROCEDURE
**********************************************************************/
CREATE PROCEDURE [dbo].[spCustomer_Login]
(
	@pEmailId varchar(50),
	@pPassword varchar(20)
)
AS  
BEGIN 

	SET NOCOUNT ON;		
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

	IF (ISNULL(@pEmailId, '') = '')
	BEGIN

		RAISERROR('EmailId is required.', 16, 1)
		RETURN

	END

	
	IF (ISNULL(@pPassword, '') = '')
	BEGIN

		RAISERROR('Password is required.', 16, 1)
		RETURN

	END

	SELECT 
		UserRegistrationId,
		FirstName,
		LastName,
		Password,
		MobileNo,
		EmailId,
		Type,
		Status,
		EntryDatetime,
		EditDateTime,
		EntryUserMasterId,
		EditUserMasterId
	FROM UserRegistration
	WHERE EmailId = @pEmailId
	AND Password = @pPassword
	AND Status = 0  -- optional: check only active user

	SET NOCOUNT OFF;	
	
END
GO
