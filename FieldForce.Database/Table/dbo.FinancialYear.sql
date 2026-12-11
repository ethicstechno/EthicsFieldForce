IF OBJECT_ID('dbo.FinancialYear', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[FinancialYear]
    (
        [FinancialYearId] numeric(18,0) NOT NULL,
        [YearId] varchar(50) NULL,
        [StartDate] date NOT NULL,
        [EndDate] date NOT NULL,
        [IsActive] bit NOT NULL DEFAULT ((1)),
        [IsDeleted] bit NOT NULL DEFAULT ((0)),
        [CreatedByUserMasterId] numeric(18,0) NOT NULL,
        [CreatedDateTime] datetime NOT NULL DEFAULT (getdate()),
        [CreatedDeviceId] varchar(50) NULL,
        [CreatedAppVersion] varchar(15) NULL,
        [UpdatedByUserMasterId] numeric(18,0) NULL,
        [UpdatedDateTime] datetime NULL,
        [UpdatedDeviceId] varchar(50) NULL,
        [UpdatedAppVersion] varchar(15) NULL,
        [DeletedByUserMasterId] numeric(18,0) NULL,
        [DeletedDateTime] datetime NULL,
        [DeletedDeviceId] varchar(50) NULL,
        PRIMARY KEY ([FinancialYearId])
    );
END
GO
