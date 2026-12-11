IF OBJECT_ID('dbo.ZoneMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ZoneMasterUDF]
    (
        [ZoneMasterUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [ZoneMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([ZoneMasterUDFId])
    );
END
GO
