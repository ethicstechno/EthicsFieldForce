IF OBJECT_ID('dbo.InquiryUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[InquiryUDF]
    (
        [InquiryId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([InquiryId])
    );
END
GO
