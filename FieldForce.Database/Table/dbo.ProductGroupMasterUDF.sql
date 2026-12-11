IF OBJECT_ID('dbo.ProductGroupMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ProductGroupMasterUDF]
    (
        [ProductGroupMasterUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [ProductGroupMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([ProductGroupMasterUDFId])
    );
END
GO
