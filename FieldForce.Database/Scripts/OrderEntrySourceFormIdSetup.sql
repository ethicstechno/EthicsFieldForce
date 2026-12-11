-- Idempotent setup script for SourceFormId isolation on Order Entry (default FormId = 214)
IF COL_LENGTH('dbo.tblOrder', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblOrder]
    ADD [SourceFormId] [bigint] NOT NULL
        CONSTRAINT [DF_tblOrder_SourceFormId] DEFAULT ((214));
END
GO

UPDATE [dbo].[tblOrder]
SET [SourceFormId] = 214
WHERE [SourceFormId] IS NULL OR [SourceFormId] = 0;
GO

