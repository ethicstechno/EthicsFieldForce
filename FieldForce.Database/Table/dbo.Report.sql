IF OBJECT_ID('dbo.Report', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Report]
    (
        [ReportId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [ReportSPName] varchar(50) NULL,
        [ReportName] varchar(50) NULL,
        [DeActivated] bit NULL,
        [SerialNo] int NULL,
        [FormId] numeric(18,0) NOT NULL DEFAULT ((0)),
        PRIMARY KEY ([ReportId])
    );
END
GO
