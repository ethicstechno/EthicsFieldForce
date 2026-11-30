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
