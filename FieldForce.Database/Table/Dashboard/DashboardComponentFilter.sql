SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DashboardComponentFilter](
	[DashboardComponentFilterId] [bigint] IDENTITY(1,1) NOT NULL,
	[ControlName] [varchar](100) NOT NULL,
	[ControlType] [varchar](50) NOT NULL,
	[FieldName] [varchar](100) NULL,
	[FieldCaption] [varchar](100) NULL,
	[DataType] [varchar](50) NULL,
	[LookupCode] [varchar](500) NULL,
	[LookupSource] [varchar](500) NULL,
	[DisplayOrder] [int] NOT NULL,
	[IsActive] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[DeletedByUserMasterId] [bigint] NULL,
	[DeletedDateTime] [datetime] NULL,
	[DeletedDeviceId] [varchar](50) NULL,
	[LookupQuery] [nvarchar](max) NULL,
	[DefaultValue] [varchar](500) NULL,
	[DefaultQuery] [nvarchar](max) NULL,
	[SearchCriteria] [varchar](max) NULL,
 CONSTRAINT [PK__Dashboar__F26A5C03F973E068] PRIMARY KEY CLUSTERED 
(
	[DashboardComponentFilterId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
ALTER TABLE [dbo].[DashboardComponentFilter] ADD  CONSTRAINT [DF_DashboardComponentFilter_IsActive]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [dbo].[DashboardComponentFilter] ADD  CONSTRAINT [DF_DashboardComponentFilter_IsDeleted]  DEFAULT ((0)) FOR [IsDeleted]
GO
