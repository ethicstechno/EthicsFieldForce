-- ============================================================================
-- FieldForceConnect: All Dashboard Charts Seed Script (FormId = 101)
-- Creates Dynamic Stored Procedures + Seeds ComponentType + Adds All Chart Types
-- to DashboardComponent & DashboardConfiguration so they display on /dashboard.
-- ============================================================================

SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

-- ============================================================================
-- 1. Seed ComponentType (1..18) if missing
-- ============================================================================
IF OBJECTPROPERTY(OBJECT_ID('dbo.ComponentType'), 'TableHasIdentity') = 1
    SET IDENTITY_INSERT dbo.ComponentType ON;

INSERT INTO dbo.ComponentType (ComponentTypeId, ComponentTypeName)
SELECT v.Id, v.Name
FROM (VALUES
    (1,  'KPI Widget'),
    (2,  'Data Grid'),
    (3,  'Chart'),
    (4,  'Line Chart'),
    (5,  'Area Chart'),
    (6,  'Pie Chart'),
    (7,  'Donut Chart'),
    (8,  'Funnel Chart'),
    (9,  'Gauge Chart'),
    (10, 'Calendar'),
    (11, 'Gantt Chart'),
    (12, 'Kanban Board'),
    (13, 'List Widget'),
    (14, 'Task List'),
    (16, 'World Map'),
    (17, 'Embedded Report'),
    (18, 'KPI Group')
) AS v(Id, Name)
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.ComponentType existing WHERE existing.ComponentTypeId = v.Id
);

IF OBJECTPROPERTY(OBJECT_ID('dbo.ComponentType'), 'TableHasIdentity') = 1
    SET IDENTITY_INSERT dbo.ComponentType OFF;
GO

-- ============================================================================
-- 2. Dynamic Stored Procedures for Charts
-- ============================================================================

-- 2A. Monthly Orders & Quotations (Bar, Horizontal Bar, Stacked Bar, Line, Area)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_MonthlyOrders')
    DROP PROCEDURE dbo.ECSP_DashboardChart_MonthlyOrders;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardChart_MonthlyOrders]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH Ord AS (
        SELECT
            YEAR(O.OrderDate) AS Yr,
            MONTH(O.OrderDate) AS Mo,
            FORMAT(O.OrderDate, 'MMM yyyy') AS MonthName,
            COUNT(DISTINCT O.OrderId) AS Orders,
            SUM(CASE WHEN O.StatusId = 2 THEN 1 ELSE 0 END) AS CompletedOrders
        FROM dbo.tblOrder O WITH (NOLOCK)
        WHERE ISNULL(O.IsActive, 1) = 1
          AND O.OrderDate IS NOT NULL
          AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
          AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
        GROUP BY YEAR(O.OrderDate), MONTH(O.OrderDate), FORMAT(O.OrderDate, 'MMM yyyy')
    )
    SELECT TOP 12 MonthName, Orders, CompletedOrders
    FROM Ord
    ORDER BY Yr DESC, Mo DESC;
END
GO

-- 2B. Category-wise Orders (Pie, Doughnut, Half Donut, Polar Area, Radar)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_CategoryWise')
    DROP PROCEDURE dbo.ECSP_DashboardChart_CategoryWise;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardChart_CategoryWise]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 8
        ISNULL(CTM.CategoryName, 'General') AS CategoryName,
        COUNT(DISTINCT O.OrderId) AS Orders
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblCategoryMaster CTM WITH (NOLOCK) ON CTM.CategoryMasterId = O.CategoryMasterId
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    GROUP BY ISNULL(CTM.CategoryName, 'General')
    ORDER BY Orders DESC;
END
GO

-- 2C. Order Status Funnel (Funnel Chart)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_OrderFunnel')
    DROP PROCEDURE dbo.ECSP_DashboardChart_OrderFunnel;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardChart_OrderFunnel]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        CASE O.StatusId
            WHEN 0 THEN 'Raised'
            WHEN 1 THEN 'Pending'
            WHEN 2 THEN 'Completed'
            ELSE 'Other'
        END AS Stage,
        COUNT(DISTINCT O.OrderId) AS TotalCount
    FROM dbo.tblOrder O WITH (NOLOCK)
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    GROUP BY O.StatusId
    ORDER BY TotalCount DESC;
END
GO

-- 2D. Order Completion % (Gauge Chart)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_OrderGauge')
    DROP PROCEDURE dbo.ECSP_DashboardChart_OrderGauge;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardChart_OrderGauge]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        'Completion %' AS Metric,
        CASE
            WHEN COUNT(1) = 0 THEN 0
            ELSE CAST((SUM(CASE WHEN O.StatusId = 2 THEN 1.0 ELSE 0.0 END) * 100.0) / COUNT(1) AS DECIMAL(5, 1))
        END AS Percentage
    FROM dbo.tblOrder O WITH (NOLOCK)
    WHERE ISNULL(O.IsActive, 1) = 1;
END
GO

-- 2E. Gantt Timeline (Gantt Chart - ComponentTypeId = 11)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardChart_Gantt')
    DROP PROCEDURE dbo.ECSP_DashboardChart_Gantt;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardChart_Gantt]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 8
        O.OrderId AS id,
        ('Order #' + CAST(O.OrderId AS VARCHAR(20)) + ' - ' + ISNULL(AM.AccountName, 'Customer')) AS name,
        ISNULL(UM.FirstName + ' ' + UM.LastName, 'User') AS owner,
        CASE O.StatusId
            WHEN 2 THEN 'Completed'
            WHEN 1 THEN 'In Progress'
            ELSE 'Planned'
        END AS status,
        CASE O.StatusId
            WHEN 2 THEN 100
            WHEN 1 THEN 60
            ELSE 25
        END AS progress,
        O.OrderDate AS startDate,
        DATEADD(DAY, 7, O.OrderDate) AS endDate
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
      AND O.OrderDate IS NOT NULL
    ORDER BY O.OrderDate DESC;
END
GO

-- ============================================================================
-- 3. Insert All Chart Widgets into DashboardComponent + DashboardConfiguration
-- ============================================================================
DECLARE @FormId BIGINT = 101; -- Change if your Dashboard Menu FormId differs

DECLARE @Charts TABLE (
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

INSERT INTO @Charts (RowIdx, ColIdx, DispOrder, Width, Height, ComponentTypeId, ChartType, ComponentTitle, ResultStoreProcedure)
VALUES
    (1, 1, 1, 6, 280, 3,  'bar',           'Vertical Bar - Monthly Orders',      'ECSP_DashboardChart_MonthlyOrders'),
    (1, 2, 2, 6, 280, 3,  'horizontalbar', 'Horizontal Bar - Monthly Orders',    'ECSP_DashboardChart_MonthlyOrders'),
    (2, 1, 3, 6, 280, 3,  'stackedbar',    'Stacked Bar - Orders vs Completed',  'ECSP_DashboardChart_MonthlyOrders'),
    (2, 2, 4, 6, 280, 4,  'line',          'Line Chart - Order Trend',           'ECSP_DashboardChart_MonthlyOrders'),
    (3, 1, 5, 6, 280, 5,  'area',          'Area Chart - Order Volume',          'ECSP_DashboardChart_MonthlyOrders'),
    (3, 2, 6, 6, 280, 6,  'pie',           'Pie Chart - Category Share',         'ECSP_DashboardChart_CategoryWise'),
    (4, 1, 7, 6, 280, 7,  'doughnut',      'Donut Chart - Category Share',       'ECSP_DashboardChart_CategoryWise'),
    (4, 2, 8, 6, 280, 7,  'halfdoughnut',  'Half Donut - Category Share',        'ECSP_DashboardChart_CategoryWise'),
    (5, 1, 9, 6, 280, 8,  'funnel',        'Funnel Chart - Order Stages',        'ECSP_DashboardChart_OrderFunnel'),
    (5, 2, 10,6, 280, 9,  'gauge',         'Gauge Chart - Order Completion %',   'ECSP_DashboardChart_OrderGauge'),
    (6, 1, 11,6, 280, 3,  'radar',         'Radar Chart - Category Spread',      'ECSP_DashboardChart_CategoryWise'),
    (6, 2, 12,6, 280, 3,  'polararea',     'Polar Area - Category Spread',       'ECSP_DashboardChart_CategoryWise'),
    (7, 1, 13,12,320, 11, 'gantt',         'Gantt Chart - Recent Order Timeline','ECSP_DashboardChart_Gantt');

DECLARE
    @RowIdx INT, @ColIdx INT, @DispOrder INT, @Width INT, @Height INT,
    @TypeId SMALLINT, @ChartType NVARCHAR(20), @Title VARCHAR(100), @SpName VARCHAR(200),
    @CompId BIGINT;

DECLARE cur CURSOR LOCAL FAST_FORWARD FOR
    SELECT RowIdx, ColIdx, DispOrder, Width, Height, ComponentTypeId, ChartType, ComponentTitle, ResultStoreProcedure
    FROM @Charts
    ORDER BY DispOrder;

OPEN cur;
FETCH NEXT FROM cur INTO @RowIdx, @ColIdx, @DispOrder, @Width, @Height, @TypeId, @ChartType, @Title, @SpName;

WHILE @@FETCH_STATUS = 0
BEGIN
    SET @CompId = NULL;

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
            NULL, '{"chartType":"' + @ChartType + '"}', NULL,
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

-- 4. Verify all mapped widgets for FormId = 101
EXEC dbo.ECSP_DashboardComponentList
    @searchString   = '',
    @pageIndex      = 1,
    @pageSize       = 50,
    @formId         = @FormId,
    @userMasterId   = 1,
    @userRoleId     = 1,
    @sortBy         = '',
    @sortDirection  = 'ASC',
    @filterCriteria = '',
    @otherCriteria  = '';
GO
