-- Idempotent setup script for SourceFormId isolation on Inquiry (default FormId = 212)
IF COL_LENGTH('dbo.tblInquiry', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblInquiry]
    ADD [SourceFormId] [bigint] NOT NULL
        CONSTRAINT [DF_tblInquiry_SourceFormId] DEFAULT ((212));
END
GO

UPDATE [dbo].[tblInquiry]
SET [SourceFormId] = 212
WHERE [SourceFormId] IS NULL OR [SourceFormId] = 0;
GO
