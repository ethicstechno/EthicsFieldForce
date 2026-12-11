IF OBJECT_ID('dbo.tblMedia', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblMedia]
    (
        [MediaId] bigint IDENTITY(1,1) NOT NULL,
        [MediaName] varchar(100) NOT NULL,
        [MediaType] tinyint NOT NULL DEFAULT ((0)),
        [Description] varchar(1000) NULL,
        [Status] tinyint NOT NULL DEFAULT ((0)),
        [EntryDatetime] datetime NOT NULL,
        [EditDateTime] datetime NULL,
        [EntryUserMasterId] bigint NOT NULL DEFAULT ((0)),
        [EditUserMasterId] bigint NULL DEFAULT ((0)),
        PRIMARY KEY ([MediaId])
    );
END
GO
