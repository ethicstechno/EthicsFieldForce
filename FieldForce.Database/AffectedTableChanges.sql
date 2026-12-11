-- ============================================================================
-- AffectedTableChanges.sql
-- Dashboard Module Table Definitions (Idempotent)
-- ============================================================================

SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

-- 1. dbo.ComponentType
IF OBJECT_ID('dbo.ComponentType', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ComponentType] (
        [ComponentTypeId] [smallint] NOT NULL,
        [ComponentTypeName] [varchar](100) NOT NULL,
        CONSTRAINT [PK_ComponentType] PRIMARY KEY CLUSTERED ([ComponentTypeId] ASC)
    );
END
GO

-- 2. dbo.DashboardComponent
IF OBJECT_ID('dbo.DashboardComponent', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[DashboardComponent](
        [DashboardComponentId] [bigint] IDENTITY(1,1) NOT NULL,
        [ComponentTitle] [varchar](100) NOT NULL,
        [ComponentTypeId] [smallint] NOT NULL,
        [ResultStoreProcedure] [varchar](200) NULL,
        [DrilldownStoreProcedure] [varchar](200) NULL,
        [ResultAPIURL] [varchar](500) NULL,
        [ChartSettingsJson] [nvarchar](max) NULL,
        [RefreshIntervalSecond] [int] NULL,
        [IsFilterEnabled] [bit] NOT NULL CONSTRAINT [DF_DashboardComponent_IsFilterEnabled] DEFAULT ((0)),
        [IsFullscreenEnabled] [bit] NOT NULL CONSTRAINT [DF_DashboardComponent_IsFullscreenEnabled] DEFAULT ((1)),
        [IsExcelExportEnabled] [bit] NOT NULL CONSTRAINT [DF_DashboardComponent_IsExcelExportEnabled] DEFAULT ((1)),
        [IsPdfExportEnabled] [bit] NOT NULL CONSTRAINT [DF_DashboardComponent_IsPdfExportEnabled] DEFAULT ((1)),
        [SourceFormId] [bigint] NOT NULL,
        [ClientId] [bigint] NULL,
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_DashboardComponent_IsActive1] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_DashboardComponent_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [bigint] NOT NULL,
        [CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_DashboardComponent_CreatedDateTime] DEFAULT (getdate()),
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
        CONSTRAINT [PK__Dashboar__FA704F4FE9462A81] PRIMARY KEY CLUSTERED ([DashboardComponentId] ASC)
    );
END
ELSE
BEGIN
    IF COL_LENGTH('dbo.DashboardComponent', 'HistoryId') IS NULL
        ALTER TABLE [dbo].[DashboardComponent] ADD [HistoryId] [bigint] NULL;
    IF COL_LENGTH('dbo.DashboardComponent', 'ChartType') IS NULL
        ALTER TABLE [dbo].[DashboardComponent] ADD [ChartType] [nvarchar](20) NULL;
END
GO

-- 3. dbo.DashboardComponentFilter
IF OBJECT_ID('dbo.DashboardComponentFilter', 'U') IS NULL
BEGIN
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
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_DashboardComponentFilter_IsActive] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_DashboardComponentFilter_IsDeleted] DEFAULT ((0)),
        [DeletedByUserMasterId] [bigint] NULL,
        [DeletedDateTime] [datetime] NULL,
        [DeletedDeviceId] [varchar](50) NULL,
        [LookupQuery] [nvarchar](max) NULL,
        [DefaultValue] [varchar](500) NULL,
        [DefaultQuery] [nvarchar](max) NULL,
        [SearchCriteria] [varchar](max) NULL,
        CONSTRAINT [PK__Dashboar__F26A5C03F973E068] PRIMARY KEY CLUSTERED ([DashboardComponentFilterId] ASC)
    );
END
ELSE
BEGIN
    IF COL_LENGTH('dbo.DashboardComponentFilter', 'LookupQuery') IS NULL
        ALTER TABLE [dbo].[DashboardComponentFilter] ADD [LookupQuery] [nvarchar](max) NULL;
    IF COL_LENGTH('dbo.DashboardComponentFilter', 'DefaultValue') IS NULL
        ALTER TABLE [dbo].[DashboardComponentFilter] ADD [DefaultValue] [varchar](500) NULL;
    IF COL_LENGTH('dbo.DashboardComponentFilter', 'DefaultQuery') IS NULL
        ALTER TABLE [dbo].[DashboardComponentFilter] ADD [DefaultQuery] [nvarchar](max) NULL;
    IF COL_LENGTH('dbo.DashboardComponentFilter', 'SearchCriteria') IS NULL
        ALTER TABLE [dbo].[DashboardComponentFilter] ADD [SearchCriteria] [varchar](max) NULL;
END
GO

-- 4. dbo.DashboardComponentFilterMapping
IF OBJECT_ID('dbo.DashboardComponentFilterMapping', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[DashboardComponentFilterMapping](
        [DashboardComponentFilterMappingId] [bigint] IDENTITY(1,1) NOT NULL,
        [DashboardComponentId] [bigint] NOT NULL,
        [DashboardComponentFilterId] [bigint] NOT NULL,
        [DisplayOrder] [int] NOT NULL CONSTRAINT [DF_DashboardComponentFilterMapping_DisplayOrder] DEFAULT ((1)),
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_DashboardComponentFilterMapping_IsActive] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_DashboardComponentFilterMapping_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [bigint] NULL,
        [CreatedDateTime] [datetime] NULL,
        [UpdatedByUserMasterId] [bigint] NULL,
        [UpdatedDateTime] [datetime] NULL,
        [IsMandatory] [bit] NOT NULL CONSTRAINT [DF_DashboardComponentFilterMapping_IsMandatory] DEFAULT ((0)),
        CONSTRAINT [PK_DashboardComponentFilterMapping] PRIMARY KEY CLUSTERED ([DashboardComponentFilterMappingId] ASC)
    );
END
ELSE
BEGIN
    IF COL_LENGTH('dbo.DashboardComponentFilterMapping', 'IsMandatory') IS NULL
        ALTER TABLE [dbo].[DashboardComponentFilterMapping] ADD [IsMandatory] [bit] NOT NULL CONSTRAINT [DF_DashboardComponentFilterMapping_IsMandatory] DEFAULT ((0));
END
GO

-- 5. dbo.DashboardComponentHistory
IF OBJECT_ID('dbo.DashboardComponentHistory', 'U') IS NULL
BEGIN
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
        CONSTRAINT [PK_DashboardComponentHistory] PRIMARY KEY CLUSTERED ([DashboardComponentHistoryId] ASC)
    );
END
GO

-- 6. dbo.DashboardConfiguration
IF OBJECT_ID('dbo.DashboardConfiguration', 'U') IS NULL
BEGIN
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
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_DashboardConfiguration_IsActive1] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_DashboardConfiguration_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [bigint] NOT NULL,
        [CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_DashboardConfiguration_CreatedDateTime] DEFAULT (getdate()),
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
        CONSTRAINT [PK__Dashboar__F5227DE7BBFC3336] PRIMARY KEY CLUSTERED ([DashboardConfigurationId] ASC)
    );
END
GO

IF COL_LENGTH('dbo.tblVisit', 'DayLogId') IS NULL
BEGIN
    ALTER TABLE dbo.tblVisit
    ADD DayLogId BIGINT NOT NULL CONSTRAINT DF_tblVisit_DayLogId DEFAULT ((0));
END
GO