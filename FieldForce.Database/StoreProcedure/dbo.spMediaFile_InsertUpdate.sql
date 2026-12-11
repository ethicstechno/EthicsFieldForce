IF OBJECT_ID('dbo.spMediaFile_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMediaFile_InsertUpdate];
GO

CREATE PROCEDURE spMediaFile_InsertUpdate
(
    @pMediaFileId BIGINT,
    @pMediaId BIGINT,
    @pFileName VARCHAR(100),
    @pFilePath VARCHAR(500),
    @pStatus BIGINT,
    @pEntryUserMasterId BIGINT,
    @pReturnValue BIGINT OUTPUT
)
AS
BEGIN

    SET NOCOUNT ON;
	SET XACT_ABORT ON;
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    IF NOT EXISTS ( SELECT 1 from tblMediaFile WITH (NOLOCK) WHERE MediaFileId = @pMediaFileId)  
    BEGIN

        INSERT INTO tblMediaFile 
		(
			MediaId, 
			FileName, 
			FilePath,
			Status, 
			EntryDatetime, 
			EntryUserMasterId
		)
        VALUES 
		(
			@pMediaId, 
			@pFileName, 
			@pFilePath,
			@pStatus, 
			GETDATE(), 
			@pEntryUserMasterId
		);

        SET @pMediaFileId = SCOPE_IDENTITY();
        SET @pReturnValue = @pMediaFileId;

    END
    ELSE
    BEGIN

        UPDATE tblMediaFile SET
            FileName = @pFileName,
			FilePath = @pFilePath,
            Status = @pStatus,
            EditDateTime = GETDATE(),
            EditUserMasterId = @pEntryUserMasterId
        WHERE MediaFileId = @pMediaFileId;

        SET @pReturnValue = @pMediaFileId;

    END

    Return @pReturnValue

	SET NOCOUNT OFF;
	SET XACT_ABORT OFF;

END
GO
