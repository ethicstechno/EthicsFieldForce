IF OBJECT_ID('dbo.CountryMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[CountryMasterUDF]
    (
        [CountryMasterUDFId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [CountryMasterId] numeric(18,0) NOT NULL,
        [UDF_Test_13] nvarchar(MAX) NULL,
        PRIMARY KEY ([CountryMasterUDFId])
    );
END
GO
