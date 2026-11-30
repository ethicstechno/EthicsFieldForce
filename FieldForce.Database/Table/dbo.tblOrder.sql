
CREATE TABLE [dbo].[tblOrder](
	[OrderId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
	[OrderDate] [date] NULL,
	[OrderMode] [tinyint] NULL,
	[CategoryMasterId] [int] NULL,
	[AccountMasterId] [int] NULL,
	[ContactPersonName] [varchar](50) NULL,
	[DistributorAccountMasterId] [numeric](18, 0) NULL,
	[Remarks] [varchar](500) NULL,
	[FilePath] [varchar](500) NULL,
	[StatusId] [tinyint] NULL,
	[IsActive] [bit] NULL,
	[CommandId] [tinyint] NULL,
	[CreateBy] [int] NULL,
	[CreateDateTime] [datetime] NULL,
	[UpdateBy] [int] NULL,
	[UpdateDateTime] [datetime] NULL,
	[Deleteby] [int] NULL,
	[DeleteDateTime] [datetime] NULL,
	[DeleteRemarks] [varchar](500) NULL
) ON [PRIMARY]
GO


