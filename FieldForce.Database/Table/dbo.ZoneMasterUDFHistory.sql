IF OBJECT_ID('dbo.ZoneMasterUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[ZoneMasterUDFHistory]
    (
        [ZoneMasterUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [ZoneMasterHistoryId] numeric(18,0) NOT NULL,
        [ZoneMasterUDFId] numeric(18,0) NOT NULL,
        [ZoneMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([ZoneMasterUDFHistoryId])
    );
END
GO
