-- Idempotent setup script for SourceFormId isolation on Expense Entry (default FormId = 207)
IF COL_LENGTH('dbo.tblExpense', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblExpense]
    ADD [SourceFormId] [bigint] NOT NULL
        CONSTRAINT [DF_tblExpense_SourceFormId] DEFAULT ((207));
END
GO

UPDATE [dbo].[tblExpense]
SET [SourceFormId] = 207
WHERE [SourceFormId] IS NULL OR [SourceFormId] = 0;
GO
