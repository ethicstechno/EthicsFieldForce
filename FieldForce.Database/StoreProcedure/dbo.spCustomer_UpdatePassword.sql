IF OBJECT_ID('dbo.spCustomer_UpdatePassword', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCustomer_UpdatePassword];
GO

/*********************************************************************
SP Name		: spUsers_VerifyByEmail
Created By	: Rank Mohit
Create On	: 2025-08-02
Modified By : 
Modified On : 
Description : Record in Customer forgot password
**********************************************************************/
CREATE PROCEDURE [dbo].[spCustomer_UpdatePassword]
(
	@pEmailId varchar(50),
	@pPassword varchar(20),
	@pConfirmPassword varchar(20)
)
AS  
BEGIN 

		SET NOCOUNT ON;
		SET XACT_ABORT ON;
	    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
	
	IF (RTRIM(LTRIM(@pEmailId)) = '' OR @pEmailId IS NULL OR @pEmailId = 'string') 
    BEGIN
	      RAISERROR('Email is required.',16,1);
	      RETURN
    END	

    IF (RTRIM(LTRIM(@pPassword)) = '' OR @pPassword IS NULL OR @pPassword = 'string') 
    BEGIN
	     RAISERROR('Password is required.',16,1);
	     RETURN
     END	

    IF (RTRIM(LTRIM(@pConfirmPassword)) = '' OR @pConfirmPassword IS NULL OR @pConfirmPassword = 'string') 
    BEGIN
	     RAISERROR('ConfirmPassword is required.',16,1);
	     RETURN
    END	
		
	IF @pPassword = @pConfirmPassword
    BEGIN
	     UPDATE UserRegistration SET Password = @pPassword WHERE EmailId = @pEmailId

	    SELECT 1 AS StatusCode, 'Password updated successfully.' AS Message
        END
        ELSE
        BEGIN
	        SELECT 0 AS StatusCode, 'Password and Confirm Password do not match.' AS Message
        END

	SET NOCOUNT OFF;
	SET XACT_ABORT OFF;

END
GO
