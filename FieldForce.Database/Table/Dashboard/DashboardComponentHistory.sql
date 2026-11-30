SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DashboardComponentHistory](
	[DashboardComponentHistoryId] [bigint] IDENTITY(1,1) NOT NULL,
	[ActionByUserMasterId] [bigint] NULL,
	[ActionDateTime] [datetime] NULL,
	[ActionType] [varchar](50) NULL,
	[ActionReason] [varchar](500) NULL,
	[DashboardComponentId] [bigint] NULL,
	[ComponentTitle] [varchar](100) NULL,
	[ComponentTypeId] [smallint] NULL,
	[ChartType] [nvarchar](20) NULL,
	[ResultStoreProcedure] [varchar](200) NULL,
	[DrilldownStoreProcedure] [varchar](200) NULL,
	[ResultAPIURL] [varchar](500) NULL,
	[ChartSettingsJson] [nvarchar](max) NULL,
	[RefreshIntervalSecond] [int] NULL,
	[IsFilterEnabled] [bit] NULL,
	[IsFullscreenEnabled] [bit] NULL,
	[IsExcelExportEnabled] [bit] NULL,
	[IsPdfExportEnabled] [bit] NULL,
	[SourceFormId] [bigint] NULL,
	[ClientId] [bigint] NULL,
	[IsActive] [bit] NULL,
	[IsDeleted] [bit] NULL,
	[CreatedByUserMasterId] [bigint] NULL,
	[CreatedDateTime] [datetime] NULL,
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
 CONSTRAINT [PK_DashboardComponentHistory] PRIMARY KEY CLUSTERED 
(
	[DashboardComponentHistoryId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
