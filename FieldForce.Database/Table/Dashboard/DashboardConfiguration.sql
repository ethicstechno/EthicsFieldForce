SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DashboardConfiguration](
	[DashboardConfigurationId] [bigint] IDENTITY(1,1) NOT NULL,
	[FormId] [bigint] NOT NULL,
	[DashboardComponentId] [bigint] NOT NULL,
	[PlacementRowIndex] [int] NOT NULL,
	[PlacementColumnIndex] [int] NOT NULL,
	[DisplayOrder] [int] NOT NULL,
	[Width] [int] NOT NULL,
	[Height] [int] NOT NULL,
	[SourceFormId] [bigint] NOT NULL,
	[ClientId] [bigint] NULL,
	[IsActive] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedByUserMasterId] [bigint] NOT NULL,
	[CreatedDateTime] [datetime] NOT NULL,
	[CreatedDeviceId] [varchar](50) NULL,
	[CreatedAppVersion] [varchar](15) NULL,
	[UpdatedByUserMasterId] [bigint] NULL,
	[UpdatedDateTime] [datetime] NULL,
	[UpdatedDeviceId] [varchar](50) NULL,
	[UpdatedAppVersion] [varchar](15) NULL,
	[DeletedByUserMasterId] [bigint] NULL,
	[DeletedDateTime] [datetime] NULL,
	[DeletedDeviceId] [varchar](50) NULL,
	[HistoryId] [bigint] NULL,
 CONSTRAINT [PK__Dashboar__F5227DE7BBFC3336] PRIMARY KEY CLUSTERED 
(
	[DashboardConfigurationId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
ALTER TABLE [dbo].[DashboardConfiguration] ADD  CONSTRAINT [DF_DashboardConfiguration_IsActive1]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [dbo].[DashboardConfiguration] ADD  CONSTRAINT [DF_DashboardConfiguration_IsDeleted]  DEFAULT ((0)) FOR [IsDeleted]
GO
ALTER TABLE [dbo].[DashboardConfiguration] ADD  CONSTRAINT [DF_DashboardConfiguration_CreatedDateTime]  DEFAULT (getdate()) FOR [CreatedDateTime]
GO
