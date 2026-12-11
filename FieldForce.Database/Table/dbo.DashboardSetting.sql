IF OBJECT_ID('dbo.DashboardSetting', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[DashboardSetting]
    (
        [DashboardSettingId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [FormIds] varchar(250) NOT NULL,
        [SPName] varchar(1000) NOT NULL,
        [TitleName] varchar(500) NOT NULL,
        [DrillDown] bit NOT NULL DEFAULT ((0)),
        [DrillDownSPName] varchar(1000) NOT NULL,
        [IsURL] bit NOT NULL DEFAULT ((0)),
        [URLs] nvarchar(1000) NOT NULL,
        [URLIconPath] varchar(500) NOT NULL,
        [IsWidget] bit NOT NULL DEFAULT ((0)),
        [ChartType] tinyint NOT NULL DEFAULT ((0)),
        [IsActive] bit NOT NULL DEFAULT ((0)),
        [CreateBy] numeric(18,0) NOT NULL DEFAULT ((0)),
        [CreateDateTime] datetime NULL,
        [UpdateBy] numeric(18,0) NOT NULL DEFAULT ((0)),
        [UpdateDateTime] datetime NULL,
        [Deleteby] numeric(18,0) NOT NULL DEFAULT ((0)),
        [DeleteDateTime] datetime NULL,
        [SingleChartLine] tinyint NULL DEFAULT ((0)),
        [HeaderTitleName] varchar(500) NULL DEFAULT (''),
        [BackGroundColour] varchar(200) NULL DEFAULT (''),
        PRIMARY KEY ([DashboardSettingId])
    );
END
GO
