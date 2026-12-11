IF OBJECT_ID('dbo.CountryMasterUDFHistory', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[CountryMasterUDFHistory]
    (
        [CountryMasterUDFHistoryId] numeric(18,0) IDENTITY(1,1) NOT NULL,
        [CountryMasterHistoryId] numeric(18,0) NOT NULL,
        [CountryMasterUDFId] numeric(18,0) NOT NULL,
        [CountryMasterId] numeric(18,0) NOT NULL,
        [UDF_Test_13] nvarchar(MAX) NULL,
        PRIMARY KEY ([CountryMasterUDFHistoryId])
    );
END
GO
