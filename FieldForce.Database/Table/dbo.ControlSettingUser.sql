SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[ControlSettingUser](
	[ControlSettingUserId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
	[UserMasterId] [numeric](18, 0) NOT NULL,
	[ControlSettingMasterId] [numeric](18, 0) NOT NULL,
	[DisplayOrder] [int] NULL,
	[ColumnWidth] [int] NULL,
	[IsVisible] [bit] NULL,
	[IsActive] [bit] NOT NULL CONSTRAINT [DF_ControlSettingUser_IsActive] DEFAULT ((1)),
	[IsDeleted] [bit] NOT NULL CONSTRAINT [DF_ControlSettingUser_IsDeleted] DEFAULT ((0)),
	[CreatedByUserMasterId] [numeric](18, 0) NOT NULL CONSTRAINT [DF_ControlSettingUser_CreatedBy] DEFAULT ((1)),
	[CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_ControlSettingUser_CreatedDateTime] DEFAULT (GETDATE()),
	[CreatedDeviceId] [varchar](50) NULL,
	[CreatedAppVersion] [varchar](15) NULL,
	[UpdatedByUserMasterId] [numeric](18, 0) NULL,
	[UpdatedDateTime] [datetime] NULL,
	[UpdatedDeviceId] [varchar](50) NULL,
	[UpdatedAppVersion] [varchar](15) NULL,
	[DeletedByUserMasterId] [numeric](18, 0) NULL,
	[DeletedDateTime] [datetime] NULL,
	[DeletedDeviceId] [varchar](50) NULL,
	CONSTRAINT [PK_ControlSettingUser] PRIMARY KEY CLUSTERED ([ControlSettingUserId] ASC)
)
GO
