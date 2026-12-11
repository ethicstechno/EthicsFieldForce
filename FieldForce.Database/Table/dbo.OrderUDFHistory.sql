IF OBJECT_ID('dbo.OrderUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[OrderUDFHistory]
    (
        [HistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [OrderId] numeric(18,0) NOT NULL,
        [UDF_dffsdfsfdsf_214] nvarchar(MAX) NULL,
        PRIMARY KEY ([HistoryId])
    );
END
GO
