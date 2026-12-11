IF OBJECT_ID('dbo.tblInquiryDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblInquiryDetails]
    (
        [InquiryDetailsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [InquiryId] numeric(18,0) NULL DEFAULT ((0)),
        [ProductId] numeric(18,0) NULL DEFAULT ((0)),
        [Unit] varchar(20) NULL,
        [Quantity] numeric(18,3) NULL DEFAULT ((0)),
        [PendingQuantity] numeric(18,3) NULL DEFAULT ((0)),
        [Rate] numeric(18,4) NULL DEFAULT ((0)),
        [Amount] numeric(18,2) NULL DEFAULT ((0)),
        [IsActive] bit NULL DEFAULT ((0)),
        [CommandId] tinyint NULL DEFAULT ((0)),
        [UpdateBy] int NULL DEFAULT ((0)),
        [UpdateDateTime] datetime NULL,
        [Deleteby] int NULL DEFAULT ((0)),
        [DeleteDateTime] datetime NULL,
        [VisitStatus] tinyint NOT NULL DEFAULT ((0)),
        [AltUnitQuantity] numeric(18,3) NOT NULL DEFAULT ((0)),
        [QuantityRoundOffType] tinyint NOT NULL DEFAULT ((0)),
        [PerUnitWeight] numeric(18,3) NOT NULL DEFAULT ((0)),
        [AltUnit] varchar(20) NULL,
        [ConversionFactor] numeric(28,15) NOT NULL DEFAULT ((0)),
        PRIMARY KEY ([InquiryDetailsId])
    );
END
GO
