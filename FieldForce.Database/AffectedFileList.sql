-- ============================================================================
-- AffectedFileList.sql
-- List of Dashboard Module Database Objects (Tables, Stored Procedures, Scripts)
-- ============================================================================
/*
=== 1. TABLES (FieldForce.Database/Table/Dashboard/) ===
- Table/Dashboard/ComponentType.sql
- Table/Dashboard/DashboardComponent.sql
- Table/Dashboard/DashboardComponentFilter.sql
- Table/Dashboard/DashboardComponentFilterMapping.sql
- Table/Dashboard/DashboardComponentHistory.sql
- Table/Dashboard/DashboardConfiguration.sql

=== 2. STORED PROCEDURES (FieldForce.Database/StoreProcedure/Dashboard/ & StoreProcedure/) ===
-- Dashboard Core & Configuration SPs:
- StoreProcedure/dbo.spFieldForce_Dashboard.sql
- StoreProcedure/dbo.spUserDashboardList.sql
- StoreProcedure/Dashboard/ECSP_DashboardLayoutGet.sql
- StoreProcedure/Dashboard/ECSP_DashboardComponentList.sql
- StoreProcedure/Dashboard/ECSP_DashboardComponentGet.sql
- StoreProcedure/Dashboard/ECSP_DashboardComponentInsertUpdate.sql
- StoreProcedure/Dashboard/ECSP_DashboardComponentDelete.sql
- StoreProcedure/Dashboard/ECSP_DashboardComponentFilterGet.sql
- StoreProcedure/Dashboard/ECSP_DashboardComponentFilterInsertUpdate.sql
- StoreProcedure/Dashboard/ECSP_DashboardComponentFilterDelete.sql
- StoreProcedure/Dashboard/ECSP_DashboardFilterLookupSearch.sql
- StoreProcedure/Dashboard/ECSP_InfoDashboardProfileGet.sql
- StoreProcedure/Dashboard/ECSP_SpareInfoDashboardProfileGet.sql
- Table/Dashboard/ECSP_DashboardStatsGet.sql
- Table/Dashboard/sp_GenericReportTemplate_Sample.sql

-- Dashboard Chart & Widget SPs:
- StoreProcedure/Dashboard/ECSP_DashboardChart_CategoryWise.sql
- StoreProcedure/Dashboard/ECSP_DashboardChart_Gantt.sql
- StoreProcedure/Dashboard/ECSP_DashboardChart_MonthlyOrders.sql
- StoreProcedure/Dashboard/ECSP_DashboardChart_OrderFunnel.sql
- StoreProcedure/Dashboard/ECSP_DashboardChart_OrderGauge.sql
- StoreProcedure/Dashboard/ECSP_DashboardMonthlyEnquiries.sql
- StoreProcedure/Dashboard/ECSP_DashboardProductStats.sql
- StoreProcedure/Dashboard/ECSP_DashboardTestSalesChart.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_Calendar.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_EmbeddedReport.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_Kanban.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_KpiGroup.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_OrderKPI.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_RecentOrdersGrid.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_RecentUsersList.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_TaskList.sql
- StoreProcedure/Dashboard/ECSP_DashboardWidget_WorldMap.sql

-- Live Location & Map Route Tracking SPs:
- StoreProcedure/LiveLocation/spLiveLocationMap_ListAll.sql
- StoreProcedure/MapRoute/spUsersMap_ListAll.sql
- StoreProcedure/MapRoute/spMapRoute_ListAll.sql
- StoreProcedure/MapRoute/spMapRouteUserDetailsDaySummary.sql

-- Master Fixes:
- StoreProcedure/dbo.spStateMaster_Add.sql
- StoreProcedure/dbo.spCityMaster_ListAll.sql

-- Global Search SP:
- StoreProcedure/Common/ECSP_GlobalSearch.sql

=== 3. SEED & DEPLOYMENT SCRIPTS (FieldForce.Database/Scripts/) ===
- Scripts/DashboardSettingMenuSeed.sql
- Scripts/AllDashboardChartsSeed.sql
- Scripts/AllDashboardWidgetsSeed.sql
- Scripts/TestDashboardChartSeed.sql
*/

-- Verification Query: Check which Dashboard tables and SPs exist in current DB
SELECT name AS ObjectName, type_desc AS ObjectType
FROM sys.objects
WHERE name IN (
    'ComponentType',
    'DashboardComponent',
    'DashboardComponentFilter',
    'DashboardComponentFilterMapping',
    'DashboardComponentHistory',
    'DashboardConfiguration',
    'spFieldForce_Dashboard',
    'spUserDashboardList',
    'ECSP_DashboardLayoutGet',
    'ECSP_DashboardComponentList',
    'ECSP_DashboardComponentGet',
    'ECSP_DashboardComponentInsertUpdate',
    'ECSP_DashboardComponentDelete',
    'ECSP_DashboardComponentFilterGet',
    'ECSP_DashboardComponentFilterInsertUpdate',
    'ECSP_DashboardComponentFilterDelete',
    'ECSP_DashboardFilterLookupSearch',
    'ECSP_InfoDashboardProfileGet',
    'ECSP_SpareInfoDashboardProfileGet',
    'ECSP_DashboardStatsGet',
    'ECSP_DashboardChart_CategoryWise',
    'ECSP_DashboardChart_Gantt',
    'ECSP_DashboardChart_MonthlyOrders',
    'ECSP_DashboardChart_OrderFunnel',
    'ECSP_DashboardChart_OrderGauge',
    'ECSP_DashboardMonthlyEnquiries',
    'ECSP_DashboardProductStats',
    'ECSP_DashboardTestSalesChart',
    'ECSP_DashboardWidget_Calendar',
    'ECSP_DashboardWidget_EmbeddedReport',
    'ECSP_DashboardWidget_Kanban',
    'ECSP_DashboardWidget_KpiGroup',
    'ECSP_DashboardWidget_OrderKPI',
    'ECSP_DashboardWidget_RecentOrdersGrid',
    'ECSP_DashboardWidget_RecentUsersList',
    'ECSP_DashboardWidget_TaskList',
    'ECSP_DashboardWidget_WorldMap'
)
ORDER BY type_desc, name;
GO
