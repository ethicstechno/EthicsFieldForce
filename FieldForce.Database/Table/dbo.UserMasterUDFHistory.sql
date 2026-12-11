IF OBJECT_ID('dbo.UserMasterUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserMasterUDFHistory]
    (
        [UserMasterUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [UserMasterHistoryId] numeric(18,0) NOT NULL,
        [UserMasterUDFId] numeric(18,0) NOT NULL,
        [UserMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([UserMasterUDFHistoryId])
    );
END
GO
