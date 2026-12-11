IF OBJECT_ID('dbo.StateMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[StateMasterUDF]
    (
        [StateMasterUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [StateMasterId] numeric(18,0) NOT NULL,
        [UDF_Test_14] nvarchar(MAX) NULL,
        PRIMARY KEY ([StateMasterUDFId])
    );
END
GO
