IF OBJECT_ID('dbo.StateMasterUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[StateMasterUDFHistory]
    (
        [StateMasterUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [StateMasterHistoryId] numeric(18,0) NOT NULL,
        [StateMasterUDFId] numeric(18,0) NOT NULL,
        [StateMasterId] numeric(18,0) NOT NULL,
        [UDF_Test_14] nvarchar(MAX) NULL,
        PRIMARY KEY ([StateMasterUDFHistoryId])
    );
END
GO
