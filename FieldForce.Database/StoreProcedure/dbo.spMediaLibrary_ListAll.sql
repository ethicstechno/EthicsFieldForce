IF OBJECT_ID('dbo.spMediaLibrary_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMediaLibrary_ListAll];
GO

/*********************************************************************
SP Name		: spMediaLibrary_ListAll
Created By	: Aryan Joshi
Create On	: 2025-07-29
Modified By : 
Modified On : 
Description : Listing Of Media Library
**********************************************************************/

CREATE PROCEDURE spMediaLibrary_ListAll
(
	@pMediaId decimal = 0,
	@pSourceFormId BIGINT = 0
)  
AS  
BEGIN  

	SET NOCOUNT ON;
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	IF(@pMediaId = 0)
	BEGIN

		SELECT 
			TM.MediaId, 
			TM.MediaName, 
			TM.MediaType, 
			TM.Description,
			ISNULL(TM.SourceFormId, 232) AS SourceFormId,
			CASE WHEN TM.Status = 1 THEN 'true' ELSE 'false' END AS Status
		FROM tblMedia TM
		WHERE (@pSourceFormId = 0 OR ISNULL(TM.SourceFormId, 232) = @pSourceFormId)

	END
	ELSE
	BEGIN

		SELECT 
			TM.MediaId, 
			TM.MediaName, 
			TM.MediaType, 
			TM.Description,
			ISNULL(TM.SourceFormId, 232) AS SourceFormId,
			TM.Status,
			(
				SELECT 
					TMF.MediaFileId,
					TMF.FileName,
					TMF.Status,
					FORMAT(TMF.EntryDatetime, 'dd-MM-yyyy, hh:mm:ss tt') AS EntryDatetime,
					TMF.FilePath
				FROM tblMediaFile TMF
				WHERE TMF.MediaId = TM.MediaId
				FOR JSON PATH
			) AS MediaFilesJson
		FROM tblMedia TM
		WHERE TM.MediaId = @pMediaId

	END

	SET NOCOUNT OFF
	
END
GO
