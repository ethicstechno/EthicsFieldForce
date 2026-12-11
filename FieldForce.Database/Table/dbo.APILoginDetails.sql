IF OBJECT_ID('dbo.APILoginDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[APILoginDetails]
    (
        [APILoginDetailsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [TokenValue] varchar(MAX) NULL,
        [APIName] varchar(500) NULL,
        [RequestedValue] text NULL,
        [SourceCalled] varchar(500) NULL,
        [EntryDateTime] datetime NULL,
        [EntryVersion] varchar(12) NULL,
        [IsExpired] bit NULL DEFAULT ((0)),
        PRIMARY KEY ([APILoginDetailsId])
    );
END
GO
