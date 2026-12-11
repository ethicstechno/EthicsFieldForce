IF OBJECT_ID('dbo.spCustomer_VerifyByEmail', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCustomer_VerifyByEmail];
GO

CREATE PROCEDURE spCustomer_VerifyByEmail
(
    @pEmailId VARCHAR(100)
)

AS
BEGIN
    
    SET NOCOUNT ON
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    SELECT UserRegistrationId, FirstName, LastName, EmailId
    FROM UserRegistration
    WHERE EmailId = @pEmailId

    SET NOCOUNT OFF

END
GO
