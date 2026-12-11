SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DashboardComponentFilterMapping](
	[DashboardComponentFilterMappingId] [bigint] IDENTITY(1,1) NOT NULL,
	[DashboardComponentId] [bigint] NOT NULL,
	[DashboardComponentFilterId] [bigint] NOT NULL,
	[DisplayOrder] [int] NOT NULL,
	[IsActive] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedByUserMasterId] [bigint] NULL,
	[CreatedDateTime] [datetime] NULL,
	[UpdatedByUserMasterId] [bigint] NULL,
	[UpdatedDateTime] [datetime] NULL,
	[IsMandatory] [bit] NOT NULL CONSTRAINT [DF_DashboardComponentFilterMapping_IsMandatory] DEFAULT ((0)),
 CONSTRAINT [PK_DashboardComponentFilterMapping] PRIMARY KEY CLUSTERED 
(
	[DashboardComponentFilterMappingId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
ALTER TABLE [dbo].[DashboardComponentFilterMapping] ADD  CONSTRAINT [DF_DashboardComponentFilterMapping_DisplayOrder]  DEFAULT ((1)) FOR [DisplayOrder]
GO
ALTER TABLE [dbo].[DashboardComponentFilterMapping] ADD  CONSTRAINT [DF_DashboardComponentFilterMapping_IsActive]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [dbo].[DashboardComponentFilterMapping] ADD  CONSTRAINT [DF_DashboardComponentFilterMapping_IsDeleted]  DEFAULT ((0)) FOR [IsDeleted]
GO
