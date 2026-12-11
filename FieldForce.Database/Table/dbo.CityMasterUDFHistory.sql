IF OBJECT_ID('dbo.CityMasterUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[CityMasterUDFHistory]
    (
        [CityMasterUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [CityMasterHistoryId] numeric(18,0) NOT NULL,
        [CityMasterUDFId] numeric(18,0) NOT NULL,
        [CityMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([CityMasterUDFHistoryId])
    );
END
GO
