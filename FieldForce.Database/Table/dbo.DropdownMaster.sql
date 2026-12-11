IF OBJECT_ID('dbo.DropdownMaster', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[DropdownMaster]
    (
        [DropdownMasterId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [DropdownName] varchar(200) NOT NULL,
        [EntryUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [EntryDateTime] datetime NOT NULL,
        [EntryVersion] varchar(12) NOT NULL DEFAULT (space((0))),
        [EditUserMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [EditDateTime] datetime NULL,
        [EditVersion] varchar(12) NOT NULL DEFAULT (space((0))),
        PRIMARY KEY ([DropdownMasterId])
    );
END
GO
