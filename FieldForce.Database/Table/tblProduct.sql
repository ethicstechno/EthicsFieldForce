
CREATE TABLE [dbo].[tblProduct](
	[ProductId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
	[ProductName] [varchar](100) NULL,
	[ProductGroupId] [numeric](18, 0) NULL,
	[Unit] [varchar](20) NULL,
	[AltUnit] [varchar](20) NULL,
	[ConversionFactor] [numeric](28, 15) NULL,
	[MRP] [numeric](18, 4) NULL,
	[SalesPrice1] [numeric](18, 4) NULL,
	[SalesPrice2] [numeric](18, 4) NULL,
	[ImgFilePath] [varchar](500) NULL,
	[IsActive] [bit] NULL,
	[CommandId] [tinyint] NULL,
	[CreateBy] [numeric](18, 0) NULL,
	[CreateDateTime] [datetime] NULL,
	[UpdateBy] [numeric](18, 0) NULL,
	[UpdateDateTime] [datetime] NULL,
	[Deleteby] [numeric](18, 0) NULL,
	[DeleteDateTime] [datetime] NULL,
	[SourceFormId] [bigint] NOT NULL CONSTRAINT [DF_tblProduct_SourceFormId] DEFAULT ((233))
) ON [PRIMARY]
GO

