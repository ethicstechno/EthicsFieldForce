IF OBJECT_ID('dbo.tblQuotationDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblQuotationDetails]
    (
        [QuotationDetailsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [QuotationId] numeric(18,0) NULL DEFAULT ((0)),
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
        [MRP] numeric(18,4) NOT NULL DEFAULT ((0)),
        [Discount] numeric(18,4) NOT NULL DEFAULT ((0)),
        [AdditionalDiscount] numeric(18,4) NOT NULL DEFAULT ((0)),
        [PriceListDetailsId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [SchemeDetailsId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [Remarks] varchar(250) NULL,
        [DiscountAmount] numeric(18,2) NOT NULL DEFAULT ((0)),
        [AltUnitQuantity] numeric(18,3) NOT NULL DEFAULT ((0)),
        [QuantityRoundOffType] tinyint NOT NULL DEFAULT ((0)),
        [PerUnitWeight] numeric(18,3) NOT NULL DEFAULT ((0)),
        [AltUnit] varchar(20) NULL,
        [ConversionFactor] numeric(28,15) NOT NULL DEFAULT ((0)),
        [ReferenceTableName] varchar(250) NULL,
        [ReferenceDetailsId] numeric(18,0) NOT NULL DEFAULT ((0)),
        PRIMARY KEY ([QuotationDetailsId])
    );
END
GO
