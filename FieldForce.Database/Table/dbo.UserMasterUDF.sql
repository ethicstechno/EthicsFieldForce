IF OBJECT_ID('dbo.UserMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserMasterUDF]
    (
        [UserMasterUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [UserMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([UserMasterUDFId])
    );
END
GO
