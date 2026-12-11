IF OBJECT_ID('dbo.spUserAccountDelete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserAccountDelete];
GO

CREATE PROCEDURE spUserAccountDelete
(
    @emailOrMobile nvarchar(100),
    @password nvarchar(100)
)
AS
BEGIN
    
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    DECLARE @rowsAffected INT = 0;

    DELETE FROM UserRegistration
    WHERE (EmailId = @emailOrMobile OR MobileNo = @emailOrMobile)
    AND Password = @password;

    SET @rowsAffected = @@ROWCOUNT;

    -- Explicitly return the result to C# so it knows if it succeeded
    SELECT @rowsAffected AS Result;

END
GO
