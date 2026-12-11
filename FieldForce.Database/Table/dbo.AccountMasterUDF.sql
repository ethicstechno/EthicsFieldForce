IF OBJECT_ID('dbo.AccountMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[AccountMasterUDF]
    (
        [AccountMasterUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [AccountMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([AccountMasterUDFId])
    );
END
GO
