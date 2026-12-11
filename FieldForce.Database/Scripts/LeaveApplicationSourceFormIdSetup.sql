-- Idempotent setup script for SourceFormId isolation on Leave Application (default FormId = 210)
IF COL_LENGTH('dbo.tblLeaveApplication', 'SourceFormId') IS NULL
BEGIN
    ALTER TABLE [dbo].[tblLeaveApplication]
    ADD [SourceFormId] [bigint] NOT NULL
        CONSTRAINT [DF_tblLeaveApplication_SourceFormId] DEFAULT ((210));
END
GO

UPDATE [dbo].[tblLeaveApplication]
SET [SourceFormId] = 210
WHERE [SourceFormId] IS NULL OR [SourceFormId] = 0;
GO
