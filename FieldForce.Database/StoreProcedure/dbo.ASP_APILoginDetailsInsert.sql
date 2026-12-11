IF OBJECT_ID('dbo.ASP_APILoginDetailsInsert', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ASP_APILoginDetailsInsert];
GO

/*********************************************************************
SP Name		: EXEC ASP_APILoginDetailsInsert
Created By	: Goletar.Nikunj
Create On	:
Modified By : 
Modified On : 
Description : insert APILoginDetails Record
**********************************************************************/

CREATE PROCEDURE [dbo].[ASP_APILoginDetailsInsert]
(	
	@tokenValue varchar(MAX) = null,
	@aPIName  varchar(500) = null,
	@requestedValue text = null,
	@sourceCalled varchar(500) = null,	
	@entryVersion varchar(12) = null,
	@IsExpired bit = 0,
	@returnValue numeric(18,0) out
)
--WITH ENCRYPTION
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @returnValue = 0 
	
	IF EXISTS ( SELECT TOP 1 1 FROM APILoginDetails WHERE EntryDateTime < DATEADD(hour, -48, GETDATE()) )
	BEGIN
		
		INSERT INTO APILoginDetailsHistory
		SELECT *, GETDATE() AS TransferDatetime FROM APILoginDetails WHERE EntryDateTime < DATEADD(hour, -48, GETDATE())

		DELETE FROM APILoginDetails WHERE EntryDateTime < DATEADD(hour, -48, GETDATE())
	
	END

	INSERT INTO APILoginDetails 
	(		
		TokenValue,
		APIName,
		RequestedValue,
		SourceCalled,
		EntryDateTime,
		EntryVersion,
		IsExpired
	)
	VALUES 
	(		
		(CASE WHEN ( ( ISNULL(@tokenValue, '') = '') OR ( LOWER( ISNULL(@tokenValue, 'string') ) = 'string') ) THEN null ELSE @tokenValue END),	
		(CASE WHEN ( ( ISNULL(@aPIName, '') = '') OR ( LOWER( ISNULL(@aPIName, 'string') ) = 'string') ) THEN null ELSE @aPIName END),
		@requestedValue,	
		(CASE WHEN ( ( ISNULL(@sourceCalled, '') = '') OR ( LOWER( ISNULL(@sourceCalled, 'string') ) = 'string') ) THEN null ELSE @sourceCalled END),	
		GETDATE(),
		(CASE WHEN ( ( ISNULL(@entryVersion, '') = '') OR ( LOWER( ISNULL(@entryVersion, 'string') ) = 'string') ) THEN null ELSE @entryVersion END),
		0
	)

	SET @returnValue = 1

	RETURN @returnValue	

END
GO
