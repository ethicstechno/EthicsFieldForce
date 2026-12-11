IF OBJECT_ID('dbo.spAPILoginDetailsInsert', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAPILoginDetailsInsert];
GO

/*********************************************************************
SP Name		: EXEC spAPILoginDetailsInsert
Created By	: Goletar.Nikunj
Create On	:
Modified By : 
Modified On : 
Description : insert APILoginDetails Record
**********************************************************************/

CREATE PROCEDURE spAPILoginDetailsInsert
(	
	@tokenValue varchar(MAX) = null,
	@aPIName  varchar(500) = null,
	@requestedValue text = null,
	@sourceCalled varchar(500) = null,	
	@entryVersion varchar(12) = null,
	@IsExpired bit = 0,
	@pReturnValue numeric(18,0) out
)
--WITH ENCRYPTION
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0 
	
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

	SET @pReturnValue = 1

	RETURN @pReturnValue	

END
GO
