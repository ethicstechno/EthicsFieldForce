-- Idempotent setup script for SourceFormId isolation on Party / Dealer (default FormId = 204)
IF COL_LENGTH('dbo.tblAccountMaster', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblAccountMaster]
    ADD [SourceFormId] [bigint] NOT NULL
        CONSTRAINT [DF_tblAccountMaster_SourceFormId] DEFAULT ((204));
END
GO

UPDATE [dbo].[tblAccountMaster]
SET [SourceFormId] = 204
WHERE [SourceFormId] IS NULL OR [SourceFormId] = 0;
GO
