IF OBJECT_ID('dbo.spDeleteUserAccount', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDeleteUserAccount];
GO

CREATE PROCEDURE spDeleteUserAccount
(
    @emailOrMobile nvarchar(100),
    @password nvarchar(100)
)
AS
BEGIN
    
    SET NOCOUNT ON
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    DELETE FROM UserRegistration
    WHERE (EmailId = @emailOrMobile OR MobileNo = @emailOrMobile)
    AND Password = @password

    SET NOCOUNT OFF

END
GO
