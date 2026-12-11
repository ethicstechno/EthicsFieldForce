IF OBJECT_ID('dbo.ProductMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ProductMasterUDF]
    (
        [ProductMasterUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [ProductMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([ProductMasterUDFId])
    );
END
GO
