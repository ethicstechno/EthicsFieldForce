IF OBJECT_ID('dbo.tblVisitDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblVisitDetails]
    (
        [VisitDetailsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [VisitId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [TableName] varchar(200) NULL,
        [ReferenceId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [Remarks] varchar(1000) NULL,
        [EntryUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [EntryDateTime] datetime NOT NULL,
        [EntryVersion] varchar(12) NOT NULL,
        [EditUserMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [EditDateTime] datetime NULL,
        [EditVersion] varchar(12) NULL,
        PRIMARY KEY ([VisitDetailsId])
    );
END
GO
