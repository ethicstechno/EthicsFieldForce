SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF OBJECT_ID('dbo.ControlSettingClient', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ControlSettingClient](
        [ControlSettingClientId] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
        [ControlSettingMasterId] [numeric](18, 0) NULL,
        [FormId] [numeric](18, 0) NOT NULL,
        [PageName] [varchar](100) NULL,
        [TabName] [varchar](100) NULL,
        [SectionName] [varchar](100) NULL,
        [ControlName] [varchar](100) NOT NULL,
        [ControlType] [varchar](50) NOT NULL,
        [FieldName] [varchar](100) NOT NULL,
        [FieldCaption] [varchar](100) NOT NULL,
        [DataType] [varchar](50) NULL,
        [TableName] [varchar](200) NULL,
        [Formula] [varchar](1000) NULL,
        [LookupSource] [varchar](100) NULL,
        [LookupOptions] [nvarchar](max) NULL,
        [DefaultValue] [varchar](250) NULL,
        [DisplayOrder] [int] NOT NULL CONSTRAINT [DF_ControlSettingClient_DisplayOrder] DEFAULT ((1)),
        [ColumnWidth] [int] NOT NULL CONSTRAINT [DF_ControlSettingClient_ColumnWidth] DEFAULT ((4)),
        [IsVisible] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsVisible] DEFAULT ((1)),
        [IsEditable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsEditable] DEFAULT ((1)),
        [IsSortable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsSortable] DEFAULT ((1)),
        [IsFilterable] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsFilterable] DEFAULT ((1)),
        [IsMandatory] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsMandatory] DEFAULT ((0)),
        [MandatoryCondition] [varchar](1000) NULL,
        [MandatoryMessage] [varchar](250) NULL,
        [IsUserDefinedField] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsUDF] DEFAULT ((0)),
        [IsActive] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsActive] DEFAULT ((1)),
        [IsDeleted] [bit] NOT NULL CONSTRAINT [DF_ControlSettingClient_IsDeleted] DEFAULT ((0)),
        [CreatedByUserMasterId] [numeric](18, 0) NOT NULL CONSTRAINT [DF_ControlSettingClient_CreatedBy] DEFAULT ((1)),
        [CreatedDateTime] [datetime] NOT NULL CONSTRAINT [DF_ControlSettingClient_CreatedDateTime] DEFAULT (GETDATE()),
        [UpdatedByUserMasterId] [numeric](18, 0) NULL,
        [UpdatedDateTime] [datetime] NULL,
        CONSTRAINT [PK_ControlSettingClient] PRIMARY KEY CLUSTERED ([ControlSettingClientId] ASC)
    );

    CREATE INDEX IX_ControlSettingClient_Form_Page
        ON [dbo].[ControlSettingClient] ([FormId], [PageName], [IsUserDefinedField], [IsActive], [IsDeleted]);
END
GO
