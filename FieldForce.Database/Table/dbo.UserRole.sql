IF OBJECT_ID('dbo.UserRole', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[UserRole]
    (
        [UserRoleId] bigint IDENTITY(1,1) NOT NULL,
        [UserTypeId] bigint NOT NULL,
        [UserRoleName] varchar(50) NOT NULL,
        [DefaultDashboardFormId] bigint NULL,
        [ClientId] bigint NULL,
        [SourceFormId] bigint NULL,
        [IsActive] bit NOT NULL DEFAULT ((1)),
        [IsAiEnable] bit NULL,
        [MobileFavoriteMenuIds] varchar(200) NULL,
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
        [HistoryId] bigint NULL,
        PRIMARY KEY ([UserRoleId])
    );
END
GO
