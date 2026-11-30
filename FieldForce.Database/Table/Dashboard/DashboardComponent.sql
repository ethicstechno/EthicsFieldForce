SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DashboardComponent](
	[DashboardComponentId] [bigint] IDENTITY(1,1) NOT NULL,
	[ComponentTitle] [varchar](100) NOT NULL,
	[ComponentTypeId] [smallint] NOT NULL,
	[ResultStoreProcedure] [varchar](200) NULL,
	[DrilldownStoreProcedure] [varchar](200) NULL,
	[ResultAPIURL] [varchar](500) NULL,
	[ChartSettingsJson] [nvarchar](max) NULL,
	[RefreshIntervalSecond] [int] NULL,
	[IsFilterEnabled] [bit] NOT NULL,
	[IsFullscreenEnabled] [bit] NOT NULL,
	[IsExcelExportEnabled] [bit] NOT NULL,
	[IsPdfExportEnabled] [bit] NOT NULL,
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
	[ChartType] [nvarchar](20) NULL,
 CONSTRAINT [PK__Dashboar__FA704F4FE9462A81] PRIMARY KEY CLUSTERED 
(
	[DashboardComponentId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
ALTER TABLE [dbo].[DashboardComponent] ADD  CONSTRAINT [DF_DashboardComponent_IsActive1]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [dbo].[DashboardComponent] ADD  CONSTRAINT [DF_DashboardComponent_IsDeleted]  DEFAULT ((0)) FOR [IsDeleted]
GO
ALTER TABLE [dbo].[DashboardComponent] ADD  CONSTRAINT [DF_DashboardComponent_CreatedDateTime]  DEFAULT (getdate()) FOR [CreatedDateTime]
GO
