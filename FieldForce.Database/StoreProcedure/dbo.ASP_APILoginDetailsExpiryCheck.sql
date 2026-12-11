IF OBJECT_ID('dbo.ASP_APILoginDetailsExpiryCheck', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ASP_APILoginDetailsExpiryCheck];
GO

/*********************************************************************
SP Name		: EXEC ASP_APILoginDetailsExpiryCheck
Created By	: Goletar.Nikunj
Create On	: 2024-07-13
Modified By : 
Modified On : 
Description : Check Expiry APILoginDetails Record
**********************************************************************/

CREATE PROCEDURE [dbo].[ASP_APILoginDetailsExpiryCheck]
(	
	@tokenValue varchar(MAX) = null,	
	@idleTimeInMinute int = 0,
	@returnValue numeric(18,0) out
)
--WITH ENCRYPTION
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @returnValue = 1 
	
	IF EXISTS ( SELECT TOP 1 1 FROM APILoginDetails WHERE EntryDateTime < DATEADD(hour, -48, GETDATE()) )
	BEGIN
		
		INSERT INTO APILoginDetailsHistory
		SELECT *, GETDATE() AS TransferDatetime FROM APILoginDetails WHERE EntryDateTime < DATEADD(hour, -48, GETDATE())

		DELETE FROM APILoginDetails WHERE EntryDateTime < DATEADD(hour, -48, GETDATE())
	
	END

	IF EXISTS ( SELECT TOP 1 1 FROM APILoginDetails WHERE TokenValue = @tokenValue AND IsExpired = 1)
	BEGIN

		SET @returnValue = 401

	END
	ELSE IF EXISTS ( SELECT TOP 1 1 FROM APILoginDetails WHERE TokenValue = @tokenValue AND IsExpired = 0)
	BEGIN
		
		DECLARE @findDifferenceInMinute int = 0
		DECLARE @lastDatetime DATETIME = (SELECT MAX(EntryDateTime) FROM APILoginDetails WHERE TokenValue = @tokenValue)
		
		SET @findDifferenceInMinute =  (SELECT DATEDIFF(MI, @lastDatetime, GETDATE()))

		IF (@idleTimeInMinute > 0 AND @idleTimeInMinute < @findDifferenceInMinute)
		BEGIN

			SET @returnValue = 401

		END

	END	
	
	RETURN @returnValue	

END
GO
