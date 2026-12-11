IF OBJECT_ID('dbo.VehicleTypeMasterUDF', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[VehicleTypeMasterUDF]
    (
        [VehicleTypeMasterUDFId] bigint IDENTITY(1,1) NOT NULL,
        [VehicleTypeMasterId] bigint NOT NULL,
        [UDF_JayTest_6] nvarchar(MAX) NULL,
        PRIMARY KEY ([VehicleTypeMasterUDFId])
    );
END
GO
