IF OBJECT_ID('dbo.spMediaLibrary_Delete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMediaLibrary_Delete];
GO

/*********************************************************************
SP Name		: spMediaLibrary_Delete
Created By	: Joshi Aryan
Create On	: 2025-07-30
Modified By : 
Modified On : 
Description : Media Library Delete
**********************************************************************/

CREATE PROCEDURE spMediaLibrary_Delete
(
	@pMediaId INT,
	@returnValue SMALLINT OUT
)
AS
BEGIN
		
	SET NOCOUNT ON;
	SET XACT_ABORT ON;
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
		
	IF EXISTS ( SELECT 1 FROM tblMedia WITH(NOLOCK) WHERE MediaId = @pMediaId )
	BEGIN

		DELETE FROM tblMediaFile 
		WHERE MediaId = @pMediaId
			
		DELETE FROM tblMedia 
		WHERE MediaId = @pMediaId
	
		SET @returnValue = 1

	END
	ELSE
	BEGIN

		SET @returnValue = -1

	END

	SET NOCOUNT OFF;
	SET XACT_ABORT OFF;

END
GO
