IF OBJECT_ID('dbo.LeadDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[LeadDetails]
    (
        [LeadDetailsId] decimal(18,0) IDENTITY(1,1) NOT NULL,
        [LeadId] decimal(18,0) NOT NULL,
        [ProductId] decimal(18,0) NOT NULL,
        [Quantity] decimal(18,2) NOT NULL,
        [Unit] varchar(25) NOT NULL,
        [Rate] decimal(18,4) NOT NULL,
        [Notes] text NOT NULL,
        [EntryDatetime] datetime NULL,
        [EditDateTime] datetime NULL,
        [EntryUserMasterId] decimal(18,0) NULL,
        [EditUserMasterId] decimal(18,0) NULL,
        PRIMARY KEY ([LeadDetailsId])
    );
END
GO
