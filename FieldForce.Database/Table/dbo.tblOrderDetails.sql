CREATE TABLE [dbo].[tblOrderDetails](
	[OrderDetailsId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
	[OrderId] [numeric](18, 0) NULL,
	[ProductId] [numeric](18, 0) NULL,
	[Unit] [varchar](20) NULL,
	[Quantity] [numeric](18, 3) NULL,
	[PendingQuantity] [numeric](18, 3) NULL,
	[Rate] [numeric](18, 4) NULL,
	[Amount] [numeric](18, 2) NULL,
	[IsActive] [bit] NULL,
	[CommandId] [tinyint] NULL,
	[UpdateBy] [int] NULL,
	[UpdateDateTime] [datetime] NULL,
	[Deleteby] [int] NULL,
	[DeleteDateTime] [datetime] NULL
) ON [PRIMARY]
GO


