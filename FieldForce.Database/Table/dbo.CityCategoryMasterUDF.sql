IF OBJECT_ID('dbo.CityCategoryMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[CityCategoryMasterUDF]
    (
        [CityCategoryMasterUDFId] bigint IDENTITY(1,1) NOT NULL,
        [CityCategoryMasterId] bigint NOT NULL,
        [UDF_Test_17] nvarchar(MAX) NULL,
        PRIMARY KEY ([CityCategoryMasterUDFId])
    );
END
GO
