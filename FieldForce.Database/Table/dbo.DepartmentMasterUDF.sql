IF OBJECT_ID('dbo.DepartmentMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[DepartmentMasterUDF]
    (
        [DepartmentMasterUDFId] bigint IDENTITY(1,1) NOT NULL,
        [DepartmentMasterId] bigint NOT NULL,
        [UDF_Test_7] nvarchar(MAX) NULL,
        PRIMARY KEY ([DepartmentMasterUDFId])
    );
END
GO
