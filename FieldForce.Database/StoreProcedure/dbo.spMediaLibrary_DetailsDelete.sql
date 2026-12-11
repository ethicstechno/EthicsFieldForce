IF OBJECT_ID('dbo.spMediaLibrary_DetailsDelete', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMediaLibrary_DetailsDelete];
GO

/*********************************************************************
SP Name		: spMediaLibrary_DetailsDelete
Created By	: Joshi Aryan
Create On	: 2025-07-30
Modified By : 
Modified On : 
Description : Media Library Details Delete
**********************************************************************/

CREATE PROCEDURE spMediaLibrary_DetailsDelete
(
	@pMediaFileId INT,
	@returnValue SMALLINT OUT
)
AS
BEGIN
		
	SET NOCOUNT ON;
	SET XACT_ABORT ON;
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
		
	IF EXISTS ( SELECT 1 FROM tblMediaFile WITH(NOLOCK) WHERE MediaFileId = @pMediaFileId )
	BEGIN
	
		DELETE FROM tblMediaFile 
		WHERE MediaFileId = @pMediaFileId
			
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
