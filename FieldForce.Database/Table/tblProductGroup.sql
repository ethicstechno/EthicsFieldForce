CREATE TABLE [dbo].[tblProductGroup](
	[ProductGroupId] [numeric](18, 0)  IDENTITY(1,1) NOT NULL,
	[ProductGroupName] [varchar](100) NULL,
	[ParentProductGroupId] [numeric](18, 0) NULL,
	[IsActive] [bit] NULL,
	[CommandId] [tinyint] NULL,
	[CreateBy] [numeric](18, 0) NULL,
	[CreateDateTime] [datetime] NULL,
	[UpdateBy] [numeric](18, 0) NULL,
	[UpdateDateTime] [datetime] NULL,
	[Deleteby] [numeric](18, 0) NULL,
	[DeleteDateTime] [datetime] NULL,
	[SourceFormId] [bigint] NOT NULL CONSTRAINT [DF_tblProductGroup_SourceFormId] DEFAULT ((234))
) ON [PRIMARY]
GO


