SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF OBJECT_ID('dbo.ControlSettingRole', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ControlSettingRole](
        [ControlSettingRoleId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
        [UserRoleId] [numeric](18, 0) NOT NULL,
        [ControlSettingMasterId] [numeric](18, 0) NULL,
        [ControlSettingClientId] [numeric](18, 0) NULL,
        [IsVisible] [bit] NULL,
        [IsEditable] [bit] NULL,
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_ControlSettingRole_IsActive] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_ControlSettingRole_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [numeric](18, 0) NOT NULL CONSTRAINT [DF_ControlSettingRole_CreatedBy] DEFAULT ((1)),
        [CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_ControlSettingRole_CreatedDateTime] DEFAULT (GETDATE()),
        [UpdatedByUserMasterId] [numeric](18, 0) NULL,
        [UpdatedDateTime] [datetime] NULL,
        CONSTRAINT [PK_ControlSettingRole] PRIMARY KEY CLUSTERED ([ControlSettingRoleId] ASC)
    );
END
GO
