IF OBJECT_ID('dbo.ProductGroupMasterUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ProductGroupMasterUDFHistory]
    (
        [ProductGroupMasterUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [ProductGroupMasterHistoryId] numeric(18,0) NOT NULL,
        [ProductGroupMasterUDFId] numeric(18,0) NOT NULL,
        [ProductGroupMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([ProductGroupMasterUDFHistoryId])
    );
END
GO
