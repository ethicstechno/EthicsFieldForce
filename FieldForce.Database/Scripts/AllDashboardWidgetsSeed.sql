-- ============================================================================
-- FieldForceConnect: Remaining ComponentTypes Seed Script (FormId = 101)
-- Adds dynamic SPs & widgets for ComponentTypes:
--   1 (KPI Widget), 2 (Data Grid), 10 (Calendar), 12 (Kanban Board),
--   13 (List Widget), 14 (Task List), 16 (World Map), 17 (Embedded Report), 18 (KPI Group)
-- ============================================================================

SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

-- 1. KPI Widget (ComponentTypeId = 1)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_OrderKPI')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_OrderKPI;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_OrderKPI]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    -- Returning Title + Value (multiple rows) auto-enables Multi-Card KPI mode
    SELECT 1 AS DisplayOrder, 'Total Orders' AS Title, COUNT(DISTINCT O.OrderId) AS Value
    FROM dbo.tblOrder O WITH (NOLOCK)
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    UNION ALL
    SELECT 2 AS DisplayOrder, 'Completed Orders' AS Title, COUNT(DISTINCT O.OrderId) AS Value
    FROM dbo.tblOrder O WITH (NOLOCK)
    WHERE ISNULL(O.IsActive, 1) = 1
      AND O.StatusId = 2
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    UNION ALL
    SELECT 3 AS DisplayOrder, 'Active Users' AS Title, COUNT(1) AS Value
    FROM dbo.tblUsers U WITH (NOLOCK)
    WHERE ISNULL(U.IsActive, 1) = 1
      AND ISNULL(U.IsDeleted, 0) = 0
    UNION ALL
    SELECT 4 AS DisplayOrder, 'Total Parties' AS Title, COUNT(1) AS Value
    FROM dbo.tblAccountMaster AM WITH (NOLOCK)
    WHERE ISNULL(AM.IsActive, 1) = 1;
END
GO

-- 2. Data Grid (ComponentTypeId = 2)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_RecentOrdersGrid')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_RecentOrdersGrid;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_RecentOrdersGrid]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 10
        O.OrderId,
        FORMAT(O.OrderDate, 'dd/MM/yyyy') AS OrderDate,
        ISNULL(AM.AccountName, '-') AS AccountName,
        ISNULL(CTM.CategoryName, '-') AS CategoryName,
        CASE O.StatusId WHEN 2 THEN 'Completed' WHEN 1 THEN 'Pending' ELSE 'Raised' END AS Status,
        ISNULL(UM.FirstName + ' ' + UM.LastName, '-') AS CreatedBy
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblCategoryMaster CTM WITH (NOLOCK) ON CTM.CategoryMasterId = O.CategoryMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    ORDER BY O.OrderId DESC;
END
GO

-- 10. Calendar (ComponentTypeId = 10)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_Calendar')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_Calendar;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_Calendar]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 20
        O.OrderId AS EventId,
        ('Order #' + CAST(O.OrderId AS VARCHAR(20)) + ' - ' + ISNULL(AM.AccountName, 'Customer')) AS ActivityTaskDetail,
        DATEADD(HOUR, 10, CAST(CAST(O.OrderDate AS DATE) AS DATETIME)) AS StartTime,
        DATEADD(HOUR, 11, CAST(CAST(O.OrderDate AS DATE) AS DATETIME)) AS EndTime,
        CASE O.StatusId WHEN 2 THEN 'Completed' WHEN 1 THEN 'Pending' ELSE 'Scheduled' END AS Status,
        'Order' AS SourceLabel,
        ISNULL(AM.AccountName, '') AS ReferenceName,
        ISNULL(UM.FirstName + ' ' + UM.LastName, 'FF') AS Avatars
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
      AND O.OrderDate IS NOT NULL
    ORDER BY O.OrderDate DESC;
END
GO

-- 12. Kanban Board (ComponentTypeId = 12)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_Kanban')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_Kanban;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_Kanban]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 12
        ('ORD-' + CAST(O.OrderId AS VARCHAR(20))) AS TicketNumber,
        ISNULL(AM.AccountName, 'Order #' + CAST(O.OrderId AS VARCHAR(20))) AS Title,
        CASE O.StatusId WHEN 2 THEN 'Done' WHEN 1 THEN 'In Progress' ELSE 'Backlog' END AS Stage,
        CASE O.StatusId WHEN 2 THEN 'Low' WHEN 1 THEN 'High' ELSE 'Medium' END AS Priority,
        ISNULL(UM.FirstName + ' ' + UM.LastName, 'Admin') AS AssignedTo,
        FORMAT(O.OrderDate, 'dd MMM') AS DueDate
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
    ORDER BY O.OrderId DESC;
END
GO

-- 13. List Widget (ComponentTypeId = 13)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_RecentUsersList')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_RecentUsersList;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_RecentUsersList]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 10
        U.UserId AS Id,
        (ISNULL(U.FirstName, '') + ' ' + ISNULL(U.LastName, '')) AS Title,
        ISNULL(U.CompanyEmailId, U.PersonalEmailId) AS Subtitle,
        CASE WHEN ISNULL(U.IsActive, 1) = 1 THEN 'Active' ELSE 'Inactive' END AS Status,
        FORMAT(U.CreateDateTime, 'dd MMM yyyy') AS CreatedDate
    FROM dbo.tblUsers U WITH (NOLOCK)
    WHERE ISNULL(U.IsDeleted, 0) = 0
    ORDER BY U.UserId DESC;
END
GO

-- 14. Task List (ComponentTypeId = 14)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_TaskList')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_TaskList;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_TaskList]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 10
        O.OrderId AS id,
        ('Follow-up Order #' + CAST(O.OrderId AS VARCHAR(20)) + ' - ' + ISNULL(AM.AccountName, 'Customer')) AS text,
        CASE WHEN O.StatusId = 2 THEN 1 ELSE 0 END AS done,
        CASE O.StatusId WHEN 2 THEN 'Low' WHEN 1 THEN 'High' ELSE 'Medium' END AS priority,
        FORMAT(O.OrderDate, 'dd MMM') AS due,
        ISNULL(UM.FirstName + ' ' + UM.LastName, 'User') AS owner
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    LEFT JOIN dbo.tblUsers UM WITH (NOLOCK) ON UM.UserId = O.CreateBy
    WHERE ISNULL(O.IsActive, 1) = 1
    ORDER BY O.OrderId DESC;
END
GO

-- 16. World Map (ComponentTypeId = 16)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_WorldMap')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_WorldMap;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_WorldMap]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        ISNULL(CM.CountryName, 'India') AS CountryName,
        CM.CountryId,
        COUNT(DISTINCT AM.AccountMasterId) AS Value
    FROM dbo.tblAccountMaster AM WITH (NOLOCK)
    INNER JOIN dbo.tblCityMaster CT WITH (NOLOCK) ON CT.CityId = AM.CityId
    INNER JOIN dbo.tblStateMaster SM WITH (NOLOCK) ON SM.StateID = CT.StateID
    INNER JOIN dbo.tblCountryMaster CM WITH (NOLOCK) ON CM.CountryID = SM.CountryID
    WHERE ISNULL(AM.IsActive, 1) = 1
    GROUP BY CM.CountryName, CM.CountryId
    ORDER BY Value DESC;
END
GO

-- 17. Embedded Report (ComponentTypeId = 17)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_EmbeddedReport')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_EmbeddedReport;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_EmbeddedReport]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 15
        O.OrderId,
        FORMAT(O.OrderDate, 'dd/MM/yyyy') AS OrderDate,
        ISNULL(AM.AccountName, '-') AS PartyName,
        CAST(ISNULL(OD.TotalAmount, 0) AS DECIMAL(18, 2)) AS Amount,
        CASE O.StatusId WHEN 2 THEN 'Completed' WHEN 1 THEN 'Pending' ELSE 'Raised' END AS Status
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN (
        SELECT OrderId, SUM(Amount) AS TotalAmount
        FROM dbo.tblOrderDetails WITH (NOLOCK)
        WHERE ISNULL(IsActive, 1) = 1
        GROUP BY OrderId
    ) OD ON OD.OrderId = O.OrderId
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK) ON AM.AccountMasterId = O.AccountMasterId
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
    ORDER BY O.OrderId DESC;
END
GO

-- 18. KPI Group (ComponentTypeId = 18)
IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_KpiGroup')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_KpiGroup;
GO
CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_KpiGroup]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 'Total Orders' AS Label, COUNT(1) AS Value FROM dbo.tblOrder WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1
    UNION ALL
    SELECT 'Completed Orders', COUNT(1) FROM dbo.tblOrder WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1 AND StatusId = 2
    UNION ALL
    SELECT 'Pending Orders', COUNT(1) FROM dbo.tblOrder WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1 AND StatusId IN (0, 1)
    UNION ALL
    SELECT 'Active Users', COUNT(1) FROM dbo.tblUsers WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1 AND ISNULL(IsDeleted, 0) = 0
    UNION ALL
    SELECT 'Active Parties', COUNT(1) FROM dbo.tblAccountMaster WITH (NOLOCK) WHERE ISNULL(IsActive, 1) = 1;
END
GO

-- ============================================================================
-- Insert Remaining ComponentTypes into DashboardComponent + DashboardConfiguration
-- ============================================================================
DECLARE @FormId BIGINT = 101;

DECLARE @Widgets TABLE (
    RowIdx INT,
    ColIdx INT,
    DispOrder INT,
    Width INT,
    Height INT,
    ComponentTypeId SMALLINT,
    ComponentTitle VARCHAR(100),
    ResultStoreProcedure VARCHAR(200)
);

INSERT INTO @Widgets (RowIdx, ColIdx, DispOrder, Width, Height, ComponentTypeId, ComponentTitle, ResultStoreProcedure)
VALUES
    (8,  1, 14, 3,  160, 1,  'KPI - Total Orders',            'ECSP_DashboardWidget_OrderKPI'),
    (8,  2, 15, 9,  220, 18, 'KPI Group - System Overview',   'ECSP_DashboardWidget_KpiGroup'),
    (9,  1, 16, 6,  320, 2,  'Data Grid - Recent Orders',     'ECSP_DashboardWidget_RecentOrdersGrid'),
    (9,  2, 17, 6,  320, 13, 'List Widget - Recent Users',    'ECSP_DashboardWidget_RecentUsersList'),
    (10, 1, 18, 12, 360, 10, 'Calendar - Order Schedule',     'ECSP_DashboardWidget_Calendar'),
    (11, 1, 19, 12, 360, 12, 'Kanban Board - Order Pipeline', 'ECSP_DashboardWidget_Kanban'),
    (12, 1, 20, 6,  320, 14, 'Task List - Follow-ups',        'ECSP_DashboardWidget_TaskList'),
    (12, 2, 21, 6,  320, 16, 'World Map - Party Coverage',    'ECSP_DashboardWidget_WorldMap'),
    (13, 1, 22, 12, 340, 17, 'Embedded Report - Order Summary','ECSP_DashboardWidget_EmbeddedReport');

DECLARE
    @RowIdx INT, @ColIdx INT, @DispOrder INT, @Width INT, @Height INT,
    @TypeId SMALLINT, @Title VARCHAR(100), @SpName VARCHAR(200),
    @CompId BIGINT;

DECLARE cur CURSOR LOCAL FAST_FORWARD FOR
    SELECT RowIdx, ColIdx, DispOrder, Width, Height, ComponentTypeId, ComponentTitle, ResultStoreProcedure
    FROM @Widgets
    ORDER BY DispOrder;

OPEN cur;
FETCH NEXT FROM cur INTO @RowIdx, @ColIdx, @DispOrder, @Width, @Height, @TypeId, @Title, @SpName;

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
            NULL, NULL, NULL,
            0, 1, 1, 1,
            @FormId, 1, 1, 0,
            1, GETDATE(), NULL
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

    FETCH NEXT FROM cur INTO @RowIdx, @ColIdx, @DispOrder, @Width, @Height, @TypeId, @Title, @SpName;
END

CLOSE cur;
DEALLOCATE cur;

-- Verify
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
