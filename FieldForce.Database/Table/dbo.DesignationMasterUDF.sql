IF OBJECT_ID('dbo.DesignationMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[DesignationMasterUDF]
    (
        [DesignationMasterUDFId] bigint IDENTITY(1,1) NOT NULL,
        [DesignationMasterId] bigint NOT NULL,
        [UDF_Test_8] nvarchar(MAX) NULL,
        PRIMARY KEY ([DesignationMasterUDFId])
    );
END
GO
