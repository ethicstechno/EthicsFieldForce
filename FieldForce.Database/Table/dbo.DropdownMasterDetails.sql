IF OBJECT_ID('dbo.DropdownMasterDetails', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[DropdownMasterDetails]
    (
        [DropdownMasterDetailsId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [DropdownMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [DropdownKeyId] varchar(200) NULL,
        [DropdownValue] varchar(200) NULL,
        [EntryUserMasterId] numeric(18,0) NOT NULL DEFAULT ((0)),
        [EntryDateTime] datetime NOT NULL,
        [EntryVersion] varchar(12) NOT NULL DEFAULT (space((0))),
        [EditUserMasterId] numeric(18,0) NULL DEFAULT ((0)),
        [EditDateTime] datetime NULL,
        [EditVersion] varchar(12) NULL DEFAULT (space((0))),
        [ParentDropdownMasterDetailsId] numeric(18,0) NULL DEFAULT ((0)),
        [IsActive] bit NOT NULL DEFAULT ((0)),
        PRIMARY KEY ([DropdownMasterDetailsId])
    );
END
GO
