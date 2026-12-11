-- Idempotent setup script for SourceFormId isolation on Visit (default FormId = 205)
IF COL_LENGTH('dbo.tblVisit', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblVisit]
    ADD [SourceFormId] [bigint] NOT NULL
        CONSTRAINT [DF_tblVisit_SourceFormId] DEFAULT ((205));
END
GO

UPDATE [dbo].[tblVisit]
SET [SourceFormId] = 205
WHERE [SourceFormId] IS NULL OR [SourceFormId] = 0;
GO
