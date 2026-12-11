IF OBJECT_ID('dbo.OrderUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[OrderUDF]
    (
        [OrderId] numeric(18,0) NOT NULL,
        [UDF_dffsdfsfdsf_214] nvarchar(MAX) NULL,
        PRIMARY KEY ([OrderId])
    );
END
GO
