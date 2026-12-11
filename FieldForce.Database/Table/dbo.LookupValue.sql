IF OBJECT_ID('dbo.LookupValue', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[LookupValue]
    (
        [LookupValueId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [LookupTypeId] numeric(18,0) NOT NULL,
        [ValueSeqNo] int NULL,
        [ValueName] varchar(100) NOT NULL,
        [ParentLookupValueId] numeric(18,0) NULL,
        [DisplayOrder] int NOT NULL DEFAULT ((0)),
        [IsDefault] bit NOT NULL DEFAULT ((0)),
        [IsSystemDefined] bit NOT NULL DEFAULT ((0)),
        [IsActive] bit NOT NULL DEFAULT ((1)),
        [IsDeleted] bit NOT NULL DEFAULT ((0)),
        [DeletedByUserMasterId] numeric(18,0) NULL,
        [DeletedDateTime] datetime NULL,
        [DeletedDeviceId] varchar(50) NULL,
        [PrimaryColor] varchar(50) NULL,
        [SecondaryColor] varchar(50) NULL,
        [IconPath] varchar(255) NULL,
        PRIMARY KEY ([LookupValueId])
    );
END
GO
