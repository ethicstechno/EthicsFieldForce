IF OBJECT_ID('dbo.InquiryUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[InquiryUDFHistory]
    (
        [HistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [InquiryId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([HistoryId])
    );
END
GO
