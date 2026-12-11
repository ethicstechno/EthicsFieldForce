-- ============================================================================
-- AffectedDataScript.sql
-- Seed ComponentType (1..18) and Default Dashboard Charts & Widgets (FormId = 101)
-- Idempotent: safe to run multiple times.
-- ============================================================================

SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

-- 1. Seed ComponentType (Exact standard types)
IF OBJECTPROPERTY(OBJECT_ID('dbo.ComponentType'), 'TableHasIdentity') = 1
    SET IDENTITY_INSERT dbo.ComponentType ON;

UPDATE dbo.DashboardComponent SET ComponentTypeId = 3 WHERE ComponentTypeId IN (4, 5, 6, 7, 8, 9);
DELETE FROM dbo.ComponentType WHERE ComponentTypeId IN (4, 5, 6, 7, 8, 9);

MERGE dbo.ComponentType AS target
USING (VALUES
    (1,  'KPI Widget'),
    (2,  'Data Grid'),
    (3,  'Chart'),
    (10, 'Calendar'),
    (11, 'Gantt Chart'),
    (12, 'Kanban Board'),
    (13, 'Activity Feed'),
    (14, 'Task List'),
    (15, 'Follow-up List'),
    (16, 'Geo Map'),
    (17, 'Embedded Report'),
    (18, 'KPI Group Widget'),
    (19, 'Report'),
    (20, 'Info Dashboard'),
    (21, 'Filter')
) AS src(Id, Name)
ON target.ComponentTypeId = src.Id
WHEN MATCHED AND target.ComponentTypeName <> src.Name THEN
    UPDATE SET target.ComponentTypeName = src.Name
WHEN NOT MATCHED THEN
    INSERT (ComponentTypeId, ComponentTypeName)
    VALUES (src.Id, src.Name);

IF OBJECTPROPERTY(OBJECT_ID('dbo.ComponentType'), 'TableHasIdentity') = 1
    SET IDENTITY_INSERT dbo.ComponentType OFF;
GO

-- 2. Seed DashboardComponent & DashboardConfiguration for FormId = 101
DECLARE @FormId BIGINT = 101;

DECLARE @SeedComponents TABLE (
    RowIdx INT,
    ColIdx INT,
    DispOrder INT,
    Width INT,
    Height INT,
    ComponentTypeId SMALLINT,
    ChartType NVARCHAR(20),
    ComponentTitle VARCHAR(100),
    ResultStoreProcedure VARCHAR(200)
);

INSERT INTO @SeedComponents (RowIdx, ColIdx, DispOrder, Width, Height, ComponentTypeId, ChartType, ComponentTitle, ResultStoreProcedure)
VALUES
    -- Charts (AllDashboardChartsSeed.sql)
    (1,  1, 1,  6,  280, 3,  'bar',           'Vertical Bar - Monthly Orders',       'ECSP_DashboardChart_MonthlyOrders'),
    (1,  2, 2,  6,  280, 3,  'horizontalbar', 'Horizontal Bar - Monthly Orders',     'ECSP_DashboardChart_MonthlyOrders'),
    (2,  1, 3,  6,  280, 3,  'stackedbar',    'Stacked Bar - Orders vs Completed',   'ECSP_DashboardChart_MonthlyOrders'),
    (2,  2, 4,  6,  280, 3,  'line',          'Line Chart - Order Trend',            'ECSP_DashboardChart_MonthlyOrders'),
    (3,  1, 5,  6,  280, 3,  'area',          'Area Chart - Order Volume',           'ECSP_DashboardChart_MonthlyOrders'),
    (3,  2, 6,  6,  280, 3,  'pie',           'Pie Chart - Category Share',          'ECSP_DashboardChart_CategoryWise'),
    (4,  1, 7,  6,  280, 3,  'doughnut',      'Donut Chart - Category Share',        'ECSP_DashboardChart_CategoryWise'),
    (4,  2, 8,  6,  280, 3,  'halfdoughnut',  'Half Donut - Category Share',         'ECSP_DashboardChart_CategoryWise'),
    (5,  1, 9,  6,  280, 3,  'funnel',        'Funnel Chart - Order Stages',         'ECSP_DashboardChart_OrderFunnel'),
    (5,  2, 10, 6,  280, 3,  'gauge',         'Gauge Chart - Order Completion %',    'ECSP_DashboardChart_OrderGauge'),
    (6,  1, 11, 6,  280, 3,  'radar',         'Radar Chart - Category Spread',       'ECSP_DashboardChart_CategoryWise'),
    (6,  2, 12, 6,  280, 3,  'polararea',     'Polar Area - Category Spread',        'ECSP_DashboardChart_CategoryWise'),
    (7,  1, 13, 12, 320, 11, 'gantt',         'Gantt Chart - Recent Order Timeline', 'ECSP_DashboardChart_Gantt'),
    -- Widgets (AllDashboardWidgetsSeed.sql)
    (8,  1, 14, 3,  160, 1,  NULL,            'KPI - Total Orders',                  'ECSP_DashboardWidget_OrderKPI'),
    (8,  2, 15, 9,  220, 18, NULL,            'KPI Group - System Overview',         'ECSP_DashboardWidget_KpiGroup'),
    (9,  1, 16, 6,  320, 2,  NULL,            'Data Grid - Recent Orders',           'ECSP_DashboardWidget_RecentOrdersGrid'),
    (9,  2, 17, 6,  320, 13, NULL,            'List Widget - Recent Users',          'ECSP_DashboardWidget_RecentUsersList'),
    (10, 1, 18, 12, 360, 10, NULL,            'Calendar - Order Schedule',           'ECSP_DashboardWidget_Calendar'),
    (11, 1, 19, 12, 360, 12, NULL,            'Kanban Board - Order Pipeline',       'ECSP_DashboardWidget_Kanban'),
    (12, 1, 20, 6,  320, 14, NULL,            'Task List - Follow-ups',              'ECSP_DashboardWidget_TaskList'),
    (12, 2, 21, 6,  320, 16, NULL,            'World Map - Party Coverage',          'ECSP_DashboardWidget_WorldMap'),
    (13, 1, 22, 12, 340, 17, NULL,            'Embedded Report - Order Summary',     'ECSP_DashboardWidget_EmbeddedReport');

DECLARE
    @RowIdx INT, @ColIdx INT, @DispOrder INT, @Width INT, @Height INT,
    @TypeId SMALLINT, @ChartType NVARCHAR(20), @Title VARCHAR(100), @SpName VARCHAR(200),
    @CompId BIGINT, @ChartJson NVARCHAR(MAX);

DECLARE cur CURSOR LOCAL FAST_FORWARD FOR
    SELECT RowIdx, ColIdx, DispOrder, Width, Height, ComponentTypeId, ChartType, ComponentTitle, ResultStoreProcedure
    FROM @SeedComponents
    ORDER BY DispOrder;

OPEN cur;
FETCH NEXT FROM cur INTO @RowIdx, @ColIdx, @DispOrder, @Width, @Height, @TypeId, @ChartType, @Title, @SpName;

WHILE @@FETCH_STATUS = 0
BEGIN
    SET @CompId = NULL;
    SET @ChartJson = CASE WHEN @ChartType IS NOT NULL THEN '{"chartType":"' + @ChartType + '"}' ELSE NULL END;

    SELECT @CompId = DashboardComponentId
    FROM dbo.DashboardComponent
    WHERE ComponentTitle = @Title
      AND IsDeleted = 0;

    IF @CompId IS NULL
    BEGIN
        INSERT INTO dbo.DashboardComponent (
            ComponentTitle, ComponentTypeId, ResultStoreProcedure, DrilldownStoreProcedure,
            ResultAPIURL, ChartSettingsJson, RefreshIntervalSecond,
            IsFilterEnabled, IsFullscreenEnabled, IsExcelExportEnabled, IsPdfExportEnabled,
            SourceFormId, ClientId, IsActive, IsDeleted,
            CreatedByUserMasterId, CreatedDateTime, ChartType
        )
        VALUES (
            @Title, @TypeId, @SpName, NULL,
            NULL, @ChartJson, NULL,
            0, 1, 1, 1,
            @FormId, 1, 1, 0,
            1, GETDATE(), @ChartType
        );
        SET @CompId = SCOPE_IDENTITY();
    END

    IF NOT EXISTS (
        SELECT 1
        FROM dbo.DashboardConfiguration
        WHERE FormId = @FormId
          AND DashboardComponentId = @CompId
          AND IsDeleted = 0
    )
    BEGIN
        INSERT INTO dbo.DashboardConfiguration (
            FormId, DashboardComponentId, PlacementRowIndex, PlacementColumnIndex,
            DisplayOrder, Width, Height, SourceFormId, ClientId,
            IsActive, IsDeleted, CreatedByUserMasterId, CreatedDateTime
        )
        VALUES (
            @FormId, @CompId, @RowIdx, @ColIdx,
            @DispOrder, @Width, @Height, @FormId, 1,
            1, 0, 1, GETDATE()
        );
    END

    FETCH NEXT FROM cur INTO @RowIdx, @ColIdx, @DispOrder, @Width, @Height, @TypeId, @ChartType, @Title, @SpName;
END

CLOSE cur;
DEALLOCATE cur;
GO


IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'UserTypeId')
    ALTER TABLE dbo.UserRoles ADD UserTypeId BIGINT NOT NULL DEFAULT 1;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'ClientId')
    ALTER TABLE dbo.UserRoles ADD ClientId BIGINT NULL DEFAULT 1;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'SourceFormId')
    ALTER TABLE dbo.UserRoles ADD SourceFormId BIGINT NULL DEFAULT 12;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'MobileFavoriteMenuIds')
    ALTER TABLE dbo.UserRoles ADD MobileFavoriteMenuIds VARCHAR(200) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'CreatedDeviceId')
    ALTER TABLE dbo.UserRoles ADD CreatedDeviceId VARCHAR(50) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'CreatedAppVersion')
    ALTER TABLE dbo.UserRoles ADD CreatedAppVersion VARCHAR(15) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'UpdatedDeviceId')
    ALTER TABLE dbo.UserRoles ADD UpdatedDeviceId VARCHAR(50) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'UpdatedAppVersion')
    ALTER TABLE dbo.UserRoles ADD UpdatedAppVersion VARCHAR(15) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'DeletedDeviceId')
    ALTER TABLE dbo.UserRoles ADD DeletedDeviceId VARCHAR(50) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.UserRoles') AND name = 'HistoryId')
    ALTER TABLE dbo.UserRoles ADD HistoryId BIGINT NULL;