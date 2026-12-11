IF OBJECT_ID('dbo.QuotationUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[QuotationUDFHistory]
    (
        [HistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [QuotationId] numeric(18,0) NOT NULL,
        [UDF_detailsUdf_213] nvarchar(MAX) NULL,
        PRIMARY KEY ([HistoryId])
    );
END
GO
