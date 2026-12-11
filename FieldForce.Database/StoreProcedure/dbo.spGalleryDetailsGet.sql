IF OBJECT_ID('dbo.spGalleryDetailsGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spGalleryDetailsGet];
GO

-- Modified SP to filter Status=0 in both tables
CREATE PROCEDURE spGalleryDetailsGet
(
    @pMediatype INT = NULL,
    @pMediaEntryDateTime VARCHAR(80) = NULL,
    @pMediaEditDateTime VARCHAR(80) = NULL
)
AS
BEGIN

    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    DECLARE @entryDate DATETIME = NULL;
    DECLARE @editDate DATETIME = NULL;

    IF (ISDATE(@pMediaEntryDateTime) = 1)
        SET @entryDate = CONVERT(DATETIME, @pMediaEntryDateTime, 121);

    IF (ISDATE(@pMediaEditDateTime) = 1) 
        SET @editDate = CONVERT(DATETIME, @pMediaEditDateTime, 121);

    IF @pMediatype IS NOT NULL
    BEGIN

        SELECT 
             M.MediaId,
             M.MediaType,
             M.MediaName,
             M.Description,
             MF.FileName,
             MF.FilePath,
             CONVERT(VARCHAR(23), MF.EntryDatetime, 121) AS EntryDateTime,  
             CONVERT(VARCHAR(23), MF.EditDateTime, 121)  AS EditDateTime  
        FROM tblMedia M
        INNER JOIN tblMediaFile MF ON M.MediaId = MF.MediaId
        AND M.MediaType = @pMediatype
        AND M.Status = 0
        AND MF.Status = 0
        AND
             (   @entryDate IS NULL OR 
                    (M.EntryDatetime < @entryDate AND M.EntryDatetime IS NOT NULL) 
                    OR
                    (MF.EntryDatetime < @entryDate AND MF.EntryDatetime IS NOT NULL)
              )           
        AND 
              (   @editDate IS NULL OR 
                    (M.EditDateTime < @editDate AND M.EditDateTime IS NOT NULL) 
                    OR
                    (MF.EditDateTime < @editDate AND MF.EditDateTime IS NOT NULL)
              )            

    END

    SET NOCOUNT OFF;

END
GO
