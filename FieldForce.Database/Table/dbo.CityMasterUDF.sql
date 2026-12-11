IF OBJECT_ID('dbo.CityMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[CityMasterUDF]
    (
        [CityMasterUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [CityMasterId] numeric(18,0) NOT NULL,
        PRIMARY KEY ([CityMasterUDFId])
    );
END
GO
