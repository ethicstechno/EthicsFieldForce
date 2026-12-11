IF OBJECT_ID('dbo.AccountMasterUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[AccountMasterUDFHistory]
    (
        [AccountMasterUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [AccountMasterHistoryId] numeric(18,0) NOT NULL,
        [AccountMasterUDFId] numeric(18,0) NOT NULL,
        [AccountMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([AccountMasterUDFHistoryId])
    );
END
GO
