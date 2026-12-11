IF OBJECT_ID('dbo.tblMediaFile', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tblMediaFile]
    (
        [MediaFileId] bigint IDENTITY(1,1) NOT NULL,
        [MediaId] bigint NOT NULL DEFAULT ((0)),
        [FileName] varchar(100) NOT NULL,
        [FilePath] nvarchar(500) NULL,
        [Status] bigint NOT NULL DEFAULT ((0)),
        [EntryDatetime] datetime NOT NULL,
        [EditDateTime] datetime NULL,
        [EntryUserMasterId] bigint NOT NULL DEFAULT ((0)),
        [EditUserMasterId] bigint NULL DEFAULT ((0)),
        PRIMARY KEY ([MediaFileId])
    );
END
GO
