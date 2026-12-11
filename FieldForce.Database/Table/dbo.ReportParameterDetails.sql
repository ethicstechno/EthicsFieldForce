IF OBJECT_ID('dbo.ReportParameterDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ReportParameterDetails]
    (
        [ReportParameterDetailsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [ReportId] numeric(18,0) NULL,
        [SPName] varchar(50) NULL,
        [ControlName] varchar(50) NULL,
        [Criteria] varchar(MAX) NULL,
        [DatabasefieldName] varchar(100) NULL DEFAULT (space((0))),
        [LableName] varchar(100) NULL DEFAULT (space((0))),
        [CompareCriteria] varchar(4) NULL DEFAULT (space((0))),
        [ParameterOrder] tinyint NULL,
        [ParameterType] nchar(50) NULL,
        PRIMARY KEY ([ReportParameterDetailsId])
    );
END
GO
