IF OBJECT_ID('dbo.APILoginDetailsHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[APILoginDetailsHistory]
    (
        [APILoginDetailsHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [APILoginDetailsId] numeric(18,0) NULL DEFAULT ((0)),
        [TokenValue] varchar(MAX) NULL,
        [APIName] varchar(500) NULL,
        [RequestedValue] text NULL,
        [SourceCalled] varchar(500) NULL,
        [EntryDateTime] datetime NULL,
        [EntryVersion] varchar(12) NULL,
        [IsExpired] bit NULL DEFAULT ((0)),
        [TransferDatetime] datetime NULL,
        PRIMARY KEY ([APILoginDetailsHistoryId])
    );
END
GO
