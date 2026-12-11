IF OBJECT_ID('dbo.ProductMasterUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ProductMasterUDFHistory]
    (
        [ProductMasterUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [ProductMasterHistoryId] numeric(18,0) NOT NULL,
        [ProductMasterUDFId] numeric(18,0) NOT NULL,
        [ProductMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([ProductMasterUDFHistoryId])
    );
END
GO
