-- ============================================================================
-- EthicsFieldForce: SourceFormId-wise Data Isolation for MediaLibrary
-- Safe & Idempotent: can be executed multiple times.
-- ============================================================================
SET NOCOUNT ON;
GO

-- 1. Add SourceFormId column to tblMedia if missing
IF COL_LENGTH('dbo.tblMedia', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblMedia]
    ADD [SourceFormId] BIGINT NOT NULL CONSTRAINT [DF_tblMedia_SourceFormId] DEFAULT ((232));
END
GO

-- 2. Update spMediaLibrary_ListAll
IF OBJECT_ID('dbo.spMediaLibrary_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMediaLibrary_ListAll];
GO

CREATE PROCEDURE [dbo].[spMediaLibrary_ListAll]
(
    @pMediaId DECIMAL = 0,
    @pSourceFormId BIGINT = 0
)
AS
BEGIN
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    IF (@pMediaId = 0)
    BEGIN
        SELECT
            TM.MediaId,
            TM.MediaName,
            TM.MediaType,
            TM.Description,
            ISNULL(TM.SourceFormId, 232) AS SourceFormId,
            CASE WHEN TM.Status = 1 THEN 'true' ELSE 'false' END AS Status
        FROM dbo.tblMedia TM WITH (NOLOCK)
        WHERE (@pSourceFormId = 0 OR ISNULL(TM.SourceFormId, 232) = @pSourceFormId);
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
                FROM dbo.tblMediaFile TMF WITH (NOLOCK)
                WHERE TMF.MediaId = TM.MediaId
                FOR JSON PATH
            ) AS MediaFilesJson
        FROM dbo.tblMedia TM WITH (NOLOCK)
        WHERE TM.MediaId = @pMediaId;
    END

    SET NOCOUNT OFF;
END
GO

-- 3. Update spMediaLibrary_InsertUpdate
IF OBJECT_ID('dbo.spMediaLibrary_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spMediaLibrary_InsertUpdate];
GO

CREATE PROCEDURE [dbo].[spMediaLibrary_InsertUpdate]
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
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    IF NOT EXISTS (SELECT 1 FROM dbo.tblMedia WITH (NOLOCK) WHERE MediaId = @pMediaId)
    BEGIN
        INSERT INTO dbo.tblMedia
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
        UPDATE dbo.tblMedia
        SET MediaName = @pMediaName,
            MediaType = @pMediaType,
            Description = @pDescription,
            Status = @pStatus,
            EditDateTime = GETDATE(),
            EditUserMasterId = @pEntryUserMasterId
        WHERE MediaId = @pMediaId;

        SET @pReturnValue = @pMediaId;
    END

    RETURN @pReturnValue;

    SET NOCOUNT OFF;
    SET XACT_ABORT OFF;
END
GO
