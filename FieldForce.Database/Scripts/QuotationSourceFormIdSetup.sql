-- Idempotent setup script for SourceFormId isolation on Quotation (default FormId = 213)
IF COL_LENGTH('dbo.tblQuotation', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblQuotation]
    ADD [SourceFormId] [bigint] NOT NULL
        CONSTRAINT [DF_tblQuotation_SourceFormId] DEFAULT ((213));
END
GO

UPDATE [dbo].[tblQuotation]
SET [SourceFormId] = 213
WHERE [SourceFormId] IS NULL OR [SourceFormId] = 0;
GO
