SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF OBJECT_ID('dbo.ComponentType', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ComponentType] (
        [ComponentTypeId] [smallint] NOT NULL,
        [ComponentTypeName] [varchar](100) NOT NULL,
        CONSTRAINT [PK_ComponentType] PRIMARY KEY CLUSTERED ([ComponentTypeId] ASC)
    );
END
GO

IF OBJECTPROPERTY(OBJECT_ID('dbo.ComponentType'), 'TableHasIdentity') = 1
    SET IDENTITY_INSERT dbo.ComponentType ON;

-- Migrate legacy chart ComponentTypeIds (4..9) to 3 (Chart)
IF OBJECT_ID('dbo.DashboardComponent', 'U') IS NOT NULL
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
) AS src (Id, Name)
ON target.ComponentTypeId = src.Id
WHEN MATCHED AND target.ComponentTypeName <> src.Name THEN
    UPDATE SET target.ComponentTypeName = src.Name
WHEN NOT MATCHED THEN
    INSERT (ComponentTypeId, ComponentTypeName)
    VALUES (src.Id, src.Name);

IF OBJECTPROPERTY(OBJECT_ID('dbo.ComponentType'), 'TableHasIdentity') = 1
    SET IDENTITY_INSERT dbo.ComponentType OFF;
GO
