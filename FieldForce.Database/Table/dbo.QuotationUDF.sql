IF OBJECT_ID('dbo.QuotationUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[QuotationUDF]
    (
        [QuotationId] numeric(18,0) NOT NULL,
        [UDF_detailsUdf_213] nvarchar(MAX) NULL,
        PRIMARY KEY ([QuotationId])
    );
END
GO
