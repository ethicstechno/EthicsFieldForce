IF OBJECT_ID('dbo.LookupType', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[LookupType]
    (
        [LookupTypeId] bigint IDENTITY(1,1) NOT NULL,
        [LookupTypeCode] varchar(100) NOT NULL,
        [LookupTypeName] varchar(100) NOT NULL,
        [IsSystemDefined] bit NOT NULL DEFAULT ((0)),
        [IsActive] bit NOT NULL DEFAULT ((1)),
        [IsDeleted] bit NOT NULL DEFAULT ((0)),
        [CreatedByUserMasterId] bigint NOT NULL,
        [CreatedDateTime] datetime NOT NULL DEFAULT (getdate()),
        [CreatedDeviceId] varchar(50) NULL,
        [CreatedAppVersion] varchar(15) NULL,
        [UpdatedByUserMasterId] bigint NULL,
        [UpdatedDateTime] datetime NULL,
        [UpdatedDeviceId] varchar(50) NULL,
        [UpdatedAppVersion] varchar(15) NULL,
        [DeletedByUserMasterId] bigint NULL,
        [DeletedDateTime] datetime NULL,
        [DeletedDeviceId] varchar(50) NULL,
        PRIMARY KEY ([LookupTypeId])
    );
END
GO
