-- ============================================================================
-- FieldForceConnect: Dynamic Dashboard Chart Widget (Orders & Amount by Month)
-- 1. Creates Dynamic SP: dbo.ECSP_DashboardTestSalesChart (reads tblOrder + tblOrderDetails)
-- 2. Seeds dbo.ComponentType (ID 1..18) if empty
-- 3. Inserts DashboardComponent + DashboardConfiguration (Height = 280 px)
-- ============================================================================

SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardTestSalesChart')
BEGIN
    DROP PROCEDURE dbo.ECSP_DashboardTestSalesChart;
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardTestSalesChart]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH MonthlyOrders AS (
        SELECT
            YEAR(O.OrderDate)  AS Yr,
            MONTH(O.OrderDate) AS Mo,
            FORMAT(O.OrderDate, 'MMM yyyy') AS MonthName,
            COUNT(DISTINCT O.OrderId) AS TotalOrders
        FROM dbo.tblOrder O WITH (NOLOCK)
        WHERE ISNULL(O.IsActive, 1) = 1
          AND O.OrderDate IS NOT NULL
          AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
          AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
        GROUP BY YEAR(O.OrderDate), MONTH(O.OrderDate), FORMAT(O.OrderDate, 'MMM yyyy')
    )
    SELECT TOP 12
        MonthName,
        TotalOrders AS Orders
    FROM MonthlyOrders
    ORDER BY Yr DESC, Mo DESC;
END
GO

-- 1. Seed ComponentType if empty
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

-- 2. Configure DashboardComponent + DashboardConfiguration
DECLARE @FormId BIGINT = 101;
DECLARE @ComponentTypeId SMALLINT = 3;
DECLARE @ComponentId BIGINT;

SELECT @ComponentId = DashboardComponentId
FROM dbo.DashboardComponent
WHERE ResultStoreProcedure = 'ECSP_DashboardTestSalesChart'
  AND IsDeleted = 0;

IF @ComponentId IS NULL
BEGIN
    INSERT INTO dbo.DashboardComponent (
        ComponentTitle,
        ComponentTypeId,
        ResultStoreProcedure,
        DrilldownStoreProcedure,
        ResultAPIURL,
        ChartSettingsJson,
        RefreshIntervalSecond,
        IsFilterEnabled,
        IsFullscreenEnabled,
        IsExcelExportEnabled,
        IsPdfExportEnabled,
        SourceFormId,
        ClientId,
        IsActive,
        IsDeleted,
        CreatedByUserMasterId,
        CreatedDateTime,
        ChartType
    )
    VALUES (
        'Monthly Orders (Dynamic)',
        @ComponentTypeId,
        'ECSP_DashboardTestSalesChart',
        NULL,
        NULL,
        NULL,
        NULL,
        0,
        1,
        1,
        1,
        @FormId,
        1,
        1,
        0,
        1,
        GETDATE(),
        'bar'
    );

    SET @ComponentId = SCOPE_IDENTITY();
END
ELSE
BEGIN
    UPDATE dbo.DashboardComponent
    SET ComponentTitle = 'Monthly Orders (Dynamic)',
        UpdatedDateTime = GETDATE()
    WHERE DashboardComponentId = @ComponentId;
END

IF NOT EXISTS (
    SELECT 1
    FROM dbo.DashboardConfiguration
    WHERE FormId = @FormId
      AND DashboardComponentId = @ComponentId
      AND IsDeleted = 0
)
BEGIN
    INSERT INTO dbo.DashboardConfiguration (
        FormId,
        DashboardComponentId,
        PlacementRowIndex,
        PlacementColumnIndex,
        DisplayOrder,
        Width,
        Height,
        SourceFormId,
        ClientId,
        IsActive,
        IsDeleted,
        CreatedByUserMasterId,
        CreatedDateTime
    )
    VALUES (
        @FormId,
        @ComponentId,
        1,
        1,
        1,
        6,
        280, -- Height is in pixels (e.g. 280px)
        @FormId,
        1,
        1,
        0,
        1,
        GETDATE()
    );
END
ELSE
BEGIN
    UPDATE dbo.DashboardConfiguration
    SET Height = 280,
        UpdatedDateTime = GETDATE()
    WHERE FormId = @FormId
      AND DashboardComponentId = @ComponentId
      AND IsDeleted = 0
      AND Height < 100;
END

-- 3. Verify SP data directly
EXEC dbo.ECSP_DashboardTestSalesChart;
GO

-- 4. Dynamic Gantt Chart Stored Procedure & Mapping (for ComponentTypeId = 11)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardTestGantt')
BEGIN
    DROP PROCEDURE dbo.ECSP_DashboardTestGantt;
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardTestGantt]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Uses recent Orders as dynamic Gantt timeline tasks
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

UPDATE dbo.DashboardComponent
SET ResultStoreProcedure = 'ECSP_DashboardTestGantt',
    UpdatedDateTime = GETDATE()
WHERE ComponentTypeId = 11
  AND IsDeleted = 0
  AND ISNULL(ResultStoreProcedure, '') = '';
GO

