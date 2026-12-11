IF OBJECT_ID('dbo.spMediaLibrary_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMediaLibrary_InsertUpdate];
GO

CREATE PROCEDURE spMediaLibrary_InsertUpdate
(
    @pMediaId BIGINT,
    @pMediaName VARCHAR(100),
    @pMediaType TINYINT,
    @pDescription VARCHAR(1000),
    @pStatus TINYINT,
    @pEntryUserMasterId BIGINT,
    @pSourceFormId BIGINT = 232,
    @pReturnValue BIGINT OUTPUT
)
AS
BEGIN

    SET NOCOUNT ON;
	SET XACT_ABORT ON;
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

    IF NOT EXISTS ( SELECT 1 from tblMedia WITH (NOLOCK) WHERE MediaId = @pMediaId)  
    BEGIN

        INSERT INTO tblMedia 
		(
			MediaName, 
			MediaType, 
			Description, 
			Status, 
			EntryDatetime, 
			EntryUserMasterId,
			SourceFormId
		)
        VALUES 
		(
			@pMediaName, 
			@pMediaType, 
			@pDescription, 
			@pStatus, 
			GETDATE(), 
			@pEntryUserMasterId,
			ISNULL(NULLIF(@pSourceFormId, 0), 232)
		);

        SET @pMediaId = SCOPE_IDENTITY();
        SET @pReturnValue = @pMediaId;

    END
    ELSE
    BEGIN

        UPDATE tblMedia SET
            MediaName = @pMediaName,
            MediaType = @pMediaType,
            Description = @pDescription,
            Status = @pStatus,
            EditDateTime = GETDATE(),
            EditUserMasterId = @pEntryUserMasterId
        WHERE MediaId = @pMediaId;

        SET @pReturnValue = @pMediaId;

    END

    Return @pReturnValue

	SET NOCOUNT OFF;
	SET XACT_ABORT OFF;

END
GO
